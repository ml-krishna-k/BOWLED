# Subscription & Order Lifecycle

## Overview

Bowled's core business revolves around **subscriptions** (meal plans) and **payments** (verification of UPI transfers). A subscription is a user's enrollment in a plan for a billing cycle; a payment is proof of UPI transfer submitted for admin verification.

**Key Concepts:**
- **Subscription** — One per user; contains plan, billing cycle, meal tracking, skips, pause state
- **Payment** — Evidence of UPI payment; must be approved by admin to activate subscription
- **Group** — Multiple users on the same plan/cycle (identified by groupCode)
- **Cycle** — Billing interval (weekly, monthly, etc.); determines total meals and price
- **Meal** — One of three daily meals (breakfast, lunch, dinner); scanned at delivery

---

## Subscription Statuses & Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending_payment: POST /subscription\n(originator path)
    [*] --> active: POST /subscription\n(group joiner)
    
    pending_payment --> active: POST /admin/payments/:id/approve\n(admin approves UPI)
    pending_payment --> expired: 48h passed\n(auto-expire on get)\nOR\nDELETE /subscription
    pending_payment --> pending_payment: POST /payments\n(resubmit new UTR)
    
    active --> expired: 30d window passed\n(auto-expire on get)\nOR\nPATCH admin/subscribers/:id/status\n{status: "churned"}
    
    expired --> [*]
    
    note right of pending_payment
        Awaiting payment proof + admin approval
        48h submit window
        User can resubmit with new UTR if rejected
    end note
    
    note right of active
        Live subscription; can scan meals
        30-day active window (from approval)
        Pause is orthogonal field
        Window extends if meals skipped
    end note
    
    note right of expired
        Window elapsed or manually churned
        No scanning allowed
        User can resubscribe fresh
    end note
```

### Status Details

#### pending_payment
- **Entry Point:** User selects plan + cycle (POST /api/subscription, originator path)
- **Duration:** 48 hours from subscription creation
- **Behavior:**
  - No meals can be scanned
  - No skips allowed
  - Payment instructions shown (orderRef, UPI QR, amount)
  - User has 48h to pay via UPI and submit proof
- **Exit:**
  - `→ active` if admin approves payment (POST /api/admin/payments/:id/approve)
  - `→ expired` if 48h passes without submission (auto-expire on GET)
  - `→ expired` if user deletes subscription (DELETE /api/subscription)
  - Can resubmit new payment (with new UTR) and stay in pending_payment
- **Implementation:** [server/src/routes/subscription.ts:166-176](../../server/src/routes/subscription.ts#L166-L176) (reconciliation on GET)

#### active
- **Entry Point:**
  - Admin approves payment (POST /api/admin/payments/:id/approve), originator path
  - User joins group (POST /api/subscription with groupCode), joiner path
- **Duration:** 30 days from activation (extended by skips)
- **Behavior:**
  - Meals can be scanned via QR (POST /api/qr/redeem)
  - Skips and pauses are fully functional
  - **Pause** is an orthogonal field: subscription remains `active` but meals not delivered
  - Today's meal status tracked (pending → served/skipped)
  - Meal history kept (last 50 scans)
- **Exit:**
  - `→ expired` if 30-day window (expiresAt) passes (auto-expire on GET)
  - `→ expired` if admin manually churns user (PATCH /api/admin/subscribers/:id/status { status: "churned" })
- **Implementation:** [server/src/routes/subscription.ts:153-158](../../server/src/routes/subscription.ts#L153-L158) (reconciliation on GET)

#### expired
- **Entry Point:** Auto-transition on window expiry OR manual churn
- **Behavior:**
  - No meals can be scanned
  - No skips allowed
  - Subscription doc stays in database (audit trail)
  - User can resubscribe by creating a new subscription
- **Exit:** None (terminal state from subscriber perspective)
- **Resubscription:** If user had an expired subscription, DELETE old one first, then POST new one

---

## Subscription Creation Flows

### Flow 1: Originator (No Group)

```
User selects plan + cycle
        ↓
POST /api/subscription {
  planId: "squad",
  billingCycleId: "monthly-31",
  // no groupCode
}
        ↓
[Backend Validation]
✓ User has no existing subscription (or existing is expired)
✓ UPI config exists (BUSINESS_UPI_ID set)
        ↓
Create Subscription:
  - status: "pending_payment"
  - groupCode: "BW-SQUAD-AX7K" (generated)
  - startedAt: 0 (set on approval)
  - cycleStartedAt: 0
  - expiresAt: 0
  - totalMeals: 270 (31 days × 3 meals/day × 3 plan members)
  - mealsServed: 0
  - today: { breakfast: "pending", lunch: "pending", dinner: "pending" }
        ↓
Compute Payment Instructions:
  - orderRef: "BWL-60C0F93E" (last 8 of subscription._id)
  - amount: 3375 INR (75/meal × 90 meals × 1 originator)
  - upiUri: "upi://pay?pa=business@sbi&pn=Bowled&am=3375&tn=BWL-60C0F93E&cu=INR"
  - submitExpiresAt: now + 48h
        ↓
Response 201: {
  subscription: { status: "pending_payment", groupCode, ... },
  paymentInstructions: { orderRef, amount, upiUri, submitExpiresAt }
}
        ↓
Frontend:
  - Shows UPI QR code (QRCodeSVG from upiUri)
  - Shows manual entry form with orderRef + amount
  - Instructs user to pay via any UPI app
  - User screenshots proof → uploads via POST /api/upload/payment-screenshot
  - POST /api/payments { utr, screenshotUrl }
```

**Source Code:**
- Plan price: [server/src/routes/subscription.ts:30-98](../../server/src/routes/subscription.ts#L30-L98)
- Subscription creation: [server/src/routes/subscription.ts:193-258](../../server/src/routes/subscription.ts#L193-L258)

---

### Flow 2: Group Joiner

```
User sees group preview (GET /api/group/:code)
        ↓
User clicks "Join" → selects plan (already determined by group)
        ↓
POST /api/subscription {
  planId: "squad",
  billingCycleId: "monthly-31",
  groupCode: "BW-SQUAD-AX7K"  // ← provided
}
        ↓
[Backend Validation]
✓ User has no existing subscription (or existing is expired)
✓ Group exists (some subscription with that groupCode)
✓ Group is not "solo" (solo groups cannot be joined)
        ↓
Inherit from Group:
  - planId = originator's planId (override client value)
  - billingCycleId = originator's billingCycleId (override)
  - groupCode = BW-SQUAD-AX7K (reuse)
        ↓
Create Subscription:
  - status: "active" (immediate; no payment needed)
  - startedAt: now (set immediately)
  - cycleStartedAt: now
  - expiresAt: now + 30 days (full window from join date)
  - totalMeals: 270
  - mealsServed: 0
  - today: { breakfast: "pending", lunch: "pending", dinner: "pending" }
        ↓
Recalculate groupSize:
  - Count all subscriptions with this groupCode
  - Update groupSize field on ALL members (including new joiner)
  - NEW groupSize = count of all members
        ↓
Response 201: {
  subscription: { status: "active", groupSize: 5, ... },
  paymentInstructions: null  // No payment needed
}
        ↓
Frontend:
  - Shows subscription active immediately
  - User can start scanning meals right away
  - QR pass page becomes available
```

**Key Differences from Originator:**
- No payment step (implicit: group originator already paid)
- Subscription active immediately
- No 48h submit window
- Full 30-day active window starts on join date (not on originator's approval date)
- groupSize recalculated across all group members

**Source Code:** [server/src/routes/subscription.ts:207-225](../../server/src/routes/subscription.ts#L207-L225)

---

## Payment Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending_verification: POST /api/payments\n(user submits proof)
    
    pending_verification --> approved: POST /api/admin/payments/:id/approve\n(admin verifies UTR)
    pending_verification --> rejected: POST /api/admin/payments/:id/reject\n(admin rejects)
    pending_verification --> rejected: 7 days passed\n(auto-reject on admin view)
    
    approved --> [*]
    rejected --> [*]
    
    note right of pending_verification
        7-day verification window
        Auto-rejects if admin doesn't act
        User can resubmit with new UTR
        Linked subscription stays pending_payment
    end note
    
    note right of approved
        Subscription → active
        startedAt, cycleStartedAt, expiresAt set
        PaymentAudit written
        Subscription's today reset to all pending
    end note
    
    note right of rejected
        Subscription stays pending_payment
        User can resubmit new payment
        No refund (never charged)
    end note
```

### Payment Submission (User → Payment Proof)

```
User has subscription in pending_payment status
        ↓
User pays via any UPI app:
  - Open any UPI app (Google Pay, PhonePe, Paytm, etc.)
  - Scan QR from app OR enter manually: business@sbi + ₹3375
  - Note UTR from confirmation screen (e.g., "311654891234")
  - Screenshot the proof
        ↓
Frontend: Cloudinary upload
  - Convert screenshot to base64 data URI
  - POST /api/upload/payment-screenshot { data }
  - Returns { url, publicId, width, height }
        ↓
Frontend: Submit Payment
  - POST /api/payments {
      utr: "311654891234",
      screenshotUrl: "https://res.cloudinary.com/bowled/image/upload/..."
    }
        ↓
[Backend Validation]
✓ User has subscription in pending_payment
✓ 48h submit window hasn't elapsed (auto-expires sub if so)
✓ UTR is globally unique (no reuse)
✓ No other payment already pending_verification for this sub
        ↓
Create Payment:
  - status: "pending_verification"
  - orderRef: "BWL-60C0F93E" (derived from subscription)
  - amount: 3375 (derived from plan + cycle)
  - submittedAt: now
  - expiresAt: now + 7 days (auto-reject window)
  - reviewedAt: null
  - reviewedBy: null
  - rejectionReason: null
        ↓
Response 201: {
  payment: {
    id, orderRef, amount, utr, screenshotUrl,
    status: "pending_verification",
    submittedAt, reviewedAt: null, rejectionReason: null
  }
}
        ↓
Frontend:
  - Shows "Payment submitted, awaiting verification" screen
  - Polls GET /api/payments/mine to check status
  - On approval → subscription active
  - On rejection → shows reason, allows resubmit
```

**Implementation:**
- Validation & creation: [server/src/routes/payments.ts:28-80](../../server/src/routes/payments.ts#L28-L80)
- Payment list: [server/src/routes/payments.ts:88-91](../../server/src/routes/payments.ts#L88-L91)

---

### Payment Verification (Admin → Approval/Rejection)

```
Admin views payment queue: GET /api/admin/payments
        ↓
Query returns pending_verification payments sorted by submittedAt
        ↓
Admin reviews each payment:
  - Looks at orderRef, amount, UTR
  - Clicks screenshot link → Cloudinary displays image
  - Searches bank records for UTR match
        ↓
Case 1: Payment Legitimate
        ↓
Admin clicks "Approve"
        ↓
POST /api/admin/payments/:id/approve
        ↓
[Backend]
✓ Payment exists and status is pending_verification
        ↓
Atomically:
  1. Mark Payment:
     - status: "approved"
     - reviewedAt: now
     - reviewedBy: admin._id
     - rejectionReason: null
  2. Mark Subscription:
     - status: "active"
     - startedAt: now
     - cycleStartedAt: now
     - expiresAt: now + 30 days
     - paymentId: payment._id (audit pointer)
     - today: { breakfast: "pending", lunch: "pending", dinner: "pending" }
  3. Create PaymentAudit:
     - action: "approved"
     - adminId, adminName, reason
     - snapshot: { utr, amount, screenshotUrl, submittedAt }
        ↓
Response 200: {
  payment: { status: "approved", reviewedAt, ... }
}
        ↓
Idempotent: Calling approve again returns the same payment (no double-charge)


Case 2: Payment Fraudulent / UTR Not Found
        ↓
Admin clicks "Reject" → enters reason
        ↓
POST /api/admin/payments/:id/reject { reason: "UTR not found in bank" }
        ↓
[Backend]
✓ Payment exists and status is pending_verification
        ↓
Atomically:
  1. Mark Payment:
     - status: "rejected"
     - reviewedAt: now
     - reviewedBy: admin._id
     - rejectionReason: "UTR not found in bank"
  2. Subscription STAYS pending_payment
  3. Create PaymentAudit:
     - action: "rejected"
     - reason: "UTR not found in bank"
     - snapshot: { ... }
        ↓
Response 200: {
  payment: { status: "rejected", rejectionReason: "UTR not found in bank", ... }
}
        ↓
User sees rejection reason via GET /api/payments/mine
        ↓
User can resubmit: POST /api/payments { utr: "NEW-UTR", screenshotUrl: "..." }
```

**Implementation:**
- Admin queue: [server/src/routes/admin.ts:221-252](../../server/src/routes/admin.ts#L221-L252)
- Approve: [server/src/routes/admin.ts:261-320](../../server/src/routes/admin.ts#L261-L320)
- Reject: Implied but not fully shown in provided code snippets

---

## Meal Scanning & Delivery

```
Subscriber has active subscription
        ↓
Subscriber opens app → Dashboard → Shows "Next Meal" + "QR Pass"
        ↓
Subscriber clicks "Show QR" → GET /api/qr/token
        ↓
Backend returns 60-second JWT token: "eyJhbGci..."
        ↓
Frontend encodes token into QR code (QRCodeSVG)
        ↓
Frontend refreshes token every 30 seconds (stays valid)
        ↓
Delivery arrives at PG
        ↓
Delivery person: Scans QR from subscriber's phone
        ↓
QR reader decodes token → calls POST /api/qr/redeem { token, slot?, mealName? }
        ↓
[Backend Validation]
✓ Token valid, not expired, type = "qr-scan"
✓ Subscription exists for user (from token.uid)
✓ Subscription status = "active"
✓ mealsServed < totalMeals
✓ today[slot] = "pending" (not already served/skipped)
        ↓
Atomically:
  1. Mark today[slot] = "served"
  2. Increment mealsServed
  3. Prepend to history:
     - scannedAt: now
     - day: Math.floor((now - startedAt) / DAY_MS)
     - slot, mealName
  4. Trim history to last 50 (pop oldest)
        ↓
Response 200: {
  ok: true,
  slot: "lunch",
  subscriberId: "507f1f77bcf86cd799439011",  // For admin UI
  mealsServed: 45,
  mealsRemaining: 225
}
        ↓
Frontend (if on admin Deliveries page):
  - Receives response with subscriberId
  - Finds matching row in deliveries list
  - Marks that row status → "served"
  - No need to wait for next poll
```

**Key Points:**
- Token valid for 60s only (short TTL prevents screenshot reuse)
- Token refreshes every 30s (subscriber always has a valid QR)
- Each scan is idempotent if attempted on same slot (would fail: not pending)
- History capped at 50; oldest dropped
- No automatic billing or deduction

**Implementation:** [server/src/routes/qr.ts:38-92](../../server/src/routes/qr.ts#L38-L92)

---

## Skip Management

### Meal Skip

```
Subscriber has active monthly subscription
        ↓
Subscriber navigates to "Skip Meals" page
        ↓
Date picker shows future dates (today + next 30 days)
        ↓
Subscriber selects date + slot (breakfast/lunch/dinner)
        ↓
POST /api/subscription/skip-meal { date: "2024-09-25", slot: "breakfast" }
        ↓
[Validation]
✓ Subscription exists and status = "active"
✓ Billing cycle is monthly (skips only on monthly)
✓ Date >= today
✓ Cutoff hasn't passed:
   - breakfast: before 21:00 previous day
   - lunch: before 09:00 same day
   - dinner: before 12:00 same day
✓ Skip limit not exceeded (5 per cycle)
✓ No duplicate skip for (date, slot)
✓ No full-day skip on same date
        ↓
Append to mealSkips:
  - id: "ms_2024-01-20_abc123" (auto-generated)
  - date: "2024-09-25"
  - slot: "breakfast"
  - requestedAt: now
        ↓
Create SkipNotification (for kitchen):
  - kind: "meal"
  - userId, subscriberName, groupCode
  - date, slot, requestedAt
        ↓
Response 200: {
  subscription: { mealSkips: [...], ... }
}
        ↓
Kitchen sees notification in admin feed
        ↓
Meals NOT automatically deducted from totalMeals
(Admin may manually adjust if needed)
```

**Cutoff Times:**
- **Breakfast:** Must skip by 21:00 previous day (plan ahead for next morning)
- **Lunch:** Must skip by 09:00 same day (morning decision)
- **Dinner:** Must skip by 12:00 same day (mid-day decision)

**Limits per Cycle:** 5 meal skips

**Implementation:** [server/src/routes/subscription.ts:281-324](../../server/src/routes/subscription.ts#L281-L324)

---

### Full-Day Skip

```
Subscriber navigates to "Skip Meals" → "Skip Full Day" tab
        ↓
Date picker shows future dates
        ↓
Subscriber selects date (e.g., "2024-09-25")
        ↓
POST /api/subscription/skip-day { date: "2024-09-25" }
        ↓
[Validation]
✓ Subscription active + monthly cycle
✓ Date >= today
✓ Cutoff passed: must request by EOD **previous day**
   (Cannot skip a day on the same day; must plan ahead)
✓ Limit not exceeded (3 per cycle)
✓ No duplicate day skip
✓ No meal skips on the same date (can't mix)
        ↓
Append to daySkips:
  - id: "ds_2024-01-21_xyz789"
  - date: "2024-09-25"
  - requestedAt: now
        ↓
Create SkipNotification:
  - kind: "day"
  - date: "2024-09-25" (no slot)
        ↓
Response 200: {
  subscription: { daySkips: [...], ... }
}
        ↓
Kitchen gets all-day notification
```

**Cutoff:** Must skip by EOD previous day (cannot skip same day)

**Limits per Cycle:** 3 full-day skips

**Implementation:** [server/src/routes/subscription.ts:326-365](../../server/src/routes/subscription.ts#L326-L365)

---

### Skip Removal

**Status:** INFERRED — GET /api/subscription shows current skips; UI likely allows remove, but endpoint not seen in provided routes.

**Expected:** `DELETE /api/subscription/skip-meal/:id` or similar (to be verified in frontend code).

---

## Pause & Resume

### Pause

```
Subscriber has active subscription
        ↓
Subscriber navigates to "Pause" section
        ↓
Date range picker: from date to to date
        ↓
POST /api/subscription/pause {
  from: "2024-09-25",
  to: "2024-10-02"
}
        ↓
[Backend]
Set subscription.pause = {
  from: epochMs("2024-09-25"),
  to: epochMs("2024-10-02")
}
        ↓
Subscription status REMAINS "active"
        ↓
Frontend maps active + pause → "Paused" state
        ↓
UI: Kitchen does not deliver during pause window
    (Implicit: skip notifications for all meals in range?)
```

**Behavior:**
- Subscription status doesn't change (still `active`)
- Pause is orthogonal; only UI interpretation changes
- No automatic skips created (pause is a signaling field)
- Admin can also set pause: PATCH /api/admin/subscribers/:id/status { status: "paused" } → sets pause to 7 days from now

**Implementation:** Implied but not in provided code snippets (likely in subscription.ts).

---

### Resume

```
Subscriber is paused
        ↓
Subscriber navigates to "Active" → clicks "Resume"
        ↓
POST /api/subscription/resume
        ↓
[Backend]
Set subscription.pause = null
        ↓
Subscription.status stays "active"
        ↓
Delivery resumes
```

**Implementation:** Implied but not shown.

---

## Subscription Expiry & Renewal

### Auto-Expiry on Active Window

```
Admin approves payment at time T
        ↓
Backend sets expiresAt = T + 30 days
        ↓
Subscriber uses subscription for 25 days
        ↓
On day 30, subscriber tries to GET /api/subscription
        ↓
Backend reconciles: if (now > expiresAt) { status = "expired" }
        ↓
Response: { subscription: { status: "expired", ... } }
        ↓
Frontend: Hides QR, disables scanning, shows "Expired" message
        ↓
To resubscribe:
  - DELETE /api/subscription (clean up old)
  - POST /api/subscription { planId, billingCycleId } (fresh)
  - Back to pending_payment → payment flow
```

**Duration:** 30 days from approval (fixed window, not sliding)

**Extension via Skips:** INFERRED — Description says "pause anytime — plan auto-extends by the days you skip" but mechanism unclear. Likely NOT implemented (skips are informational only).

**Renewal Model:** UNKNOWN — Manual resubscription required; no auto-renewal cycle

---

## Data Consistency & Edge Cases

### Scenario 1: Payment Resubmission After Rejection

```
Payment rejected → Subscription still pending_payment
        ↓
User reviews rejection reason
        ↓
User pays again via different UPI app/account
        ↓
POST /api/payments { utr: "NEW-UTR", screenshotUrl: "..." }
        ↓
Backend: Check UTR unique
✓ New UTR hasn't been used before (old one was rejected but still in DB)
        ↓
Create new Payment doc
        ↓
Admin reviews and approves
        ↓
Subscription → active
```

**Key:** Old rejected Payment stays in database (audit trail); new Payment is a separate doc.

---

### Scenario 2: Group Member Joins While Originator Pending

```
Originator: pending_payment (awaiting approval)
        ↓
Friend tries to join: POST /api/subscription { groupCode: "BW-SQUAD-AX7K" }
        ↓
Backend: Group query returns originator (status = pending_payment)
        ↓
Joiner is created as active (immediate)
        ↓
groupSize = 2 (both members)
        ↓
Result: Mixed group (joiner active, originator pending)
        ↓
If admin approves originator's payment later:
  - Originator → active
  - Joiner already active
  - Both have same groupCode, same expiresAt (?)
```

**Concern:** Joiner's expiresAt = now + 30d, but originator's expiresAt = (later when approved) + 30d. Windows don't align. May be a design gap.

**Status:** INFERRED from code; needs clarification.

---

### Scenario 3: Concurrent Scans

```
QR rider scans meal #45 → saves to database
        ↓
Instant later, same subscriber's QR is scanned by another device
        ↓
Both calls hit POST /api/qr/redeem (same token, same user)
        ↓
First write wins; second finds today[lunch] already = "served"
        ↓
Second call: Error 409 "lunch is already served"
```

**No Concurrency Control:** Mongoose saves are atomic per-document, but no optimistic locks. If somehow two writes race (unlikely), last write wins. Manual idempotency check in endpoint prevents re-serving.

---

### Scenario 4: Pause Extended During Active Window

```
Active subscription, expiresAt = Oct 10
        ↓
Admin sets 30-day pause (Sep 25 → Oct 24)
        ↓
Subscription.pause = { from: Sep 25, to: Oct 24 }
        ↓
Kitchen stops delivering during pause
        ↓
But subscription still expires Oct 10 (window NOT extended)
        ↓
On Oct 10, subscription → expired (even though paused)
        ↓
Result: Subscriber effectively loses 14 days of coverage
```

**Gap:** Description promises "plan auto-extends by the days you skip/pause" but code does NOT implement this. Pause does not extend expiresAt.

**Status:** INFERRED design gap.

---

### Scenario 5: Subscription Deleted While Payment Pending

```
Subscriber pending_payment, has submitted Payment (pending_verification)
        ↓
Subscriber: DELETE /api/subscription
        ↓
Backend:
  - Delete the Subscription doc
  - Delete all pending Payments (status = pending_verification)
  - Keep rejected/approved Payment docs (audit trail)
        ↓
Payment docs are orphaned (subscriptionId ref now dangling)
        ↓
Admin still sees orphaned Payment in queue (can view, approve/reject)
        ↓
If approved: Creates Subscription doc? Or errors?
```

**Unclear:** Whether orphaned Payment can be approved without subscription. Likely errors (subscription missing).

**Design:** Cascade delete implemented (good); referential integrity OK.

---

## Summary: Key Flows

| Flow | Trigger | Duration | Outcome |
|------|---------|----------|---------|
| **Subscription Creation (Originator)** | User selects plan | 48h | pending_payment (awaiting payment proof) |
| **Subscription Creation (Joiner)** | User joins group | instant | active (immediate) |
| **Payment Submission** | User pays UPI | 7d | pending_verification (awaiting admin review) |
| **Payment Approval** | Admin approves | instant | Subscription → active (30d window) |
| **Payment Rejection** | Admin rejects | instant | Subscription stays pending (user can resubmit) |
| **Meal Scan** | Rider scans QR | instant | today[slot] → served, mealsServed++ |
| **Meal Skip** | User requests | (stays pending) | mealSkips.append() (informational) |
| **Day Skip** | User requests | (stays pending) | daySkips.append() (informational) |
| **Pause** | User/Admin sets | (variable) | Delivery stops (pause is signaling field) |
| **Active Window Expiry** | Time passes | 30 days | Subscription → expired |
| **Churn** | Admin marks churned | instant | Subscription → expired |
| **Resubscription** | User starts over | (repeats) | New Subscription doc |

---

## UNKNOWN / Not Fully Documented

1. **Skip Auto-Extend:** Description mentions "plan auto-extends by days you skip" but code does NOT implement this. Pause/skips do NOT extend expiresAt.

2. **Orphaned Payments:** What happens if Payment is approved after its Subscription is deleted?

3. **Group Window Misalignment:** When joiner joins originator in pending, their expiresAt windows diverge. Design impact unclear.

4. **Admin Manual Adjustments:** Admin can change subscriber status, but can they adjust totalMeals/mealsServed directly? (Likely yes via admin, but endpoints not provided.)

5. **Renewal Policy:** Do subscriptions auto-renew? Or always manual resubscribe? (Always manual based on current code.)

6. **Refunds:** Is there a refund flow? (No evidence in code; one-time payment, no refunds.)

7. **Multi-Admin Concurrency:** Two admins approve same Payment simultaneously. Last write wins (no optimistic locks).

---

## Source Code Map

| Component | File | Lines |
|-----------|------|-------|
| Subscription model | server/src/models/Subscription.ts | — |
| Payment model | server/src/models/Payment.ts | — |
| Subscription routes | server/src/routes/subscription.ts | 150–400 |
| Payment routes | server/src/routes/payments.ts | 28–110 |
| QR scan route | server/src/routes/qr.ts | 38–92 |
| Admin approval | server/src/routes/admin.ts | 261–320 |
| Skip logic | server/src/lib/skip.ts | — |
| Pricing | server/src/routes/subscription.ts | 30–98 |
