# Database & ERD

## Overview

**Database:** MongoDB (Atlas or self-hosted)  
**ORM:** Mongoose 8  
**Database Name:** `bowled` (configurable)  
**Connection:** [server/src/db.ts](../../server/src/db.ts)

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o| SUBSCRIPTION : has
    SUBSCRIPTION ||--o| PAYMENT : "latest approved"
    SUBSCRIPTION ||--|{ PAYMENT_AUDIT : audit-trail
    PAYMENT ||--|{ PAYMENT_AUDIT : audit-trail
    USER ||--|{ PAYMENT_AUDIT : reviewed-by
    SUBSCRIPTION }o--o{ KITCHEN : delivery
    SUBSCRIPTION ||--|{ SKIP_NOTIFICATION : triggers
    USER ||--|{ SKIP_NOTIFICATION : initiates
    USER ||--|{ USER_ACTIVITY : logs
    SUBSCRIPTION ||--|{ MENU_OVERRIDE : overrides

    USER {
        ObjectId _id
        string googleSub "unique"
        string email "unique, lowercase"
        string picture
        string name
        boolean isAdmin
        string phone "optional, unique partial"
        object address
        string[] allergens
        boolean parentReport
        boolean notifications
        number rating
        Date createdAt
        Date updatedAt
    }

    SUBSCRIPTION {
        ObjectId _id
        ObjectId userId "unique"
        string planId "enum: solo, squad, floor"
        string billingCycleId
        string groupCode "index"
        number groupSize
        number startedAt "timestamp, 0 if pending"
        number cycleStartedAt
        number expiresAt
        ObjectId paymentId "ref to latest approved Payment"
        number totalMeals
        number mealsServed
        string status "enum: pending_payment, active, expired"
        object today "breakfast, lunch, dinner statuses"
        object[] history "last 50 scans"
        object pause "from, to timestamps"
        object[] mealSkips
        object[] daySkips
        Date createdAt
        Date updatedAt
    }

    PAYMENT {
        ObjectId _id
        ObjectId userId "index"
        ObjectId subscriptionId "index"
        string planId
        string billingCycleId
        string orderRef "unique, human-readable"
        number amount "INR"
        string currency
        string utr "unique"
        string screenshotUrl "Cloudinary URL"
        string status "enum: pending_verification, approved, rejected"
        number submittedAt
        number expiresAt
        number reviewedAt "null if pending"
        ObjectId reviewedBy "null if pending"
        string rejectionReason
        Date timestamps
    }

    PAYMENT_AUDIT {
        ObjectId _id
        ObjectId paymentId "index"
        ObjectId subscriptionId "index"
        ObjectId adminId "index"
        string adminName
        string action "enum: approved, rejected"
        string reason
        object snapshot "utr, amount, screenshotUrl, submittedAt"
        number at "epoch ms"
    }

    KITCHEN {
        ObjectId _id
        string code "unique"
        string name
        string area "index"
        string chef
        string chefPhone
        number capacityPerDay
        number todaysLoad
        number rating
        string specialty
        string fssaiGrade "enum: A, B"
        Date timestamps
    }

    MENU_OVERRIDE {
        ObjectId _id
        number dayIdx "0-6"
        string slot "enum: breakfast, lunch, dinner"
        string name
        string description
        number calories
        number rating
        boolean isVeg
        boolean loved
        string[] tags
        string imageUrl
        Date timestamps
    }

    SKIP_NOTIFICATION {
        ObjectId _id
        string kind "enum: meal, day"
        ObjectId userId "index"
        string subscriberName
        string groupCode
        string date "YYYY-MM-DD"
        string slot "breakfast, lunch, dinner (null for day)"
        number requestedAt
        Date timestamps
    }

    USER_ACTIVITY {
        ObjectId _id
        ObjectId userId "index"
        string kind "enum: register, login, profile_completed"
        string name
        string email
        string phone
        string ipAddress
        string userAgent
        number at "epoch ms, index"
    }
```

---

## Collections & Schemas

### User

**Collection:** `users`  
**Unique Indexes:**
- `googleSub` (required)
- `email` (required, lowercase, trimmed)
- `phone` (partial unique index: only non-empty strings)

**Schema:**
```typescript
{
  googleSub:     string         // Google's stable user ID (sub claim)
  email:         string         // Verified email from Google; also unique
  picture:       string         // Google profile pic URL; default ''
  name:          string         // Display name
  isAdmin:       boolean        // Admin flag; default false
  phone:         string         // Optional, collected later; undefined when unset (not '')
  address: {
    line1:       string         // e.g. "Room 101, Shanthi PG"; default "Add your address"
    area:        string         // e.g. "Velachery"; default "Chennai"
    city:        string         // Fixed to "Chennai"; default "Chennai"
  }
  pgName:        string         // Hostel/PG name; default ''
  allergens:     string[]       // Array of allergen strings; default []
  parentReport:  boolean        // Opt-in parent report; default false
  notifications: boolean        // Push/SMS opt-in; default true
  rating:        number         // User rating (used in admin stats); default 4.5
  createdAt:     Date
  updatedAt:     Date
}
```

**Implementation:** [server/src/models/User.ts](../../server/src/models/User.ts)

---

### Subscription

**Collection:** `subscriptions`  
**Unique Indexes:**
- `userId` (one subscription per user)

**Regular Indexes:**
- `groupCode` (for group joins)
- `status` (for filtering)

**Schema:**
```typescript
{
  userId:        ObjectId       // Ref to User; unique
  planId:        string         // enum: 'solo' | 'squad' | 'floor'
  billingCycleId: string        // enum: 'weekly', 'monthly-31', etc.
  groupCode:     string         // Originator generates; joiners inherit
  groupSize:     number         // Recomputed when members join; default 1
  
  // Timestamps set when admin approves payment; 0 while pending
  startedAt:     number         // Epoch ms when subscription activated
  cycleStartedAt: number        // Epoch ms of current billing cycle start
  expiresAt:     number         // Epoch ms when active window ends (now + 30d on approval)
  
  paymentId:     ObjectId|null  // Ref to latest approved Payment (audit trail)
  
  totalMeals:    number         // Pre-computed total for cycle (not 0-based)
  mealsServed:   number         // Delivered + scanned; incremented on redeem
  status:        string         // enum: 'pending_payment' | 'active' | 'expired'
  
  today: {
    breakfast:   string         // enum: 'pending' | 'served' | 'skipped'
    lunch:       string
    dinner:      string
  }
  
  history:       ServedMeal[]   // Last 50 scans (array capped at 50)
  // ServedMeal = { scannedAt: number, day: number, slot: string, mealName: string }
  
  pause:         {from, to}|null // Pause window in epoch ms; null if not paused
  
  mealSkips:     SkippedMeal[]  // Array of requested meal skips
  // SkippedMeal = { id: string, date: 'YYYY-MM-DD', slot: string, requestedAt: number }
  
  daySkips:      SkippedDay[]   // Array of requested full-day skips
  // SkippedDay = { id: string, date: 'YYYY-MM-DD', requestedAt: number }
  
  createdAt:     Date
  updatedAt:     Date
}
```

**Statuses:**
- `pending_payment` — User selected plan, awaiting payment proof + admin approval
- `active` — Admin approved; subscription is live; 30-day window active
- `expired` — expiresAt elapsed or manually churned; no more scans allowed

**Edge Cases:**
- If subscription is expired on GET, status is auto-flipped to `expired` (reconciliation)
- Pause is an orthogonal field; status remains `active` while paused
- UI maps active + pause = paused state

**Implementation:** [server/src/models/Subscription.ts](../../server/src/models/Subscription.ts)

---

### Payment

**Collection:** `payments`  
**Unique Indexes:**
- `orderRef` (human-readable, one per subscription)
- `utr` (globally unique; bank UTRs never repeat)

**Regular Indexes:**
- `userId` (user's payment history)
- `subscriptionId` (find payment for a subscription)
- `status` (admin payment queue)

**Schema:**
```typescript
{
  userId:         ObjectId      // Ref to User who submitted
  subscriptionId: ObjectId      // Ref to linked Subscription
  
  planId:         string        // Snapshot of plan at submission time
  billingCycleId: string        // Snapshot of cycle
  
  orderRef:       string        // e.g. 'BWL-60C0F93E' (last 8 of sub._id)
  amount:         number        // INR; computed server-side at creation
  currency:       string        // 'INR'
  
  utr:            string        // Bank's Unique Transaction Reference (unique globally)
  screenshotUrl:  string        // Cloudinary secure_url
  
  status:         string        // enum: 'pending_verification' | 'approved' | 'rejected'
  submittedAt:    number        // Epoch ms
  expiresAt:      number        // Auto-reject time (now + 7 days at submission)
  reviewedAt:     number|null   // When admin approved/rejected
  reviewedBy:     ObjectId|null // Ref to admin User who reviewed
  rejectionReason: string|null  // Why rejected; null if approved or pending
  
  createdAt:      Date
  updatedAt:      Date
}
```

**Statuses:**
- `pending_verification` — Submitted, awaiting admin review
- `approved` — Admin verified; links Subscription is now `active`
- `rejected` — Admin rejected; Subscription remains `pending_payment`

**Auto-Expiry:**
- If no admin action within 7 days (expiresAt elapsed), auto-rejected
- User must resubscribe with a new UTR

**Implementation:** [server/src/models/Payment.ts](../../server/src/models/Payment.ts)

---

### PaymentAudit

**Collection:** `paymentaudits`  
**Indexes:**
- `paymentId`
- `subscriptionId`
- `adminId`
- `at` (timestamp)

**Schema:**
```typescript
{
  paymentId:      ObjectId      // Ref to Payment
  subscriptionId: ObjectId      // Ref to linked Subscription (denormalized)
  adminId:        ObjectId      // Ref to admin User
  adminName:      string        // Snapshot of admin name at action time
  
  action:         string        // enum: 'approved' | 'rejected'
  reason:         string|null   // Why rejected; null if approved
  
  snapshot: {                    // Immutable snapshot at decision time
    utr:          string
    amount:       number
    screenshotUrl: string
    submittedAt:  number
  }
  
  at:             number        // Epoch ms when action taken
  // No timestamps; `at` is canonical
}
```

**Purpose:**
- Immutable audit trail of all payment decisions
- Never updated or deleted (write-once)
- Used to answer "who approved this, when, why was that rejected"

**Implementation:** [server/src/models/PaymentAudit.ts](../../server/src/models/PaymentAudit.ts)

---

### Kitchen

**Collection:** `kitchens`  
**Unique Indexes:**
- `code` (e.g. "CH-001")

**Regular Indexes:**
- `area` (filter by delivery location)

**Schema:**
```typescript
{
  code:           string        // e.g. "CH-001", unique
  name:           string        // Kitchen name
  area:           string        // Delivery area (index)
  chef:           string        // Chef name
  chefPhone:      string        // Contact number
  capacityPerDay: number        // Max meals per day
  todaysLoad:     number        // Current load for today
  rating:         number        // Kitchen rating; default 4.5
  specialty:      string        // e.g. "South Indian", "Continental"
  fssaiGrade:     string        // enum: 'A' | 'B'
  
  createdAt:      Date
  updatedAt:      Date
}
```

**Seeded:** Yes, via [server/src/seed.ts](../../server/src/seed.ts)

**Implementation:** [server/src/models/Kitchen.ts](../../server/src/models/Kitchen.ts)

---

### MenuOverride

**Collection:** `menuoverrides`  
**Unique Indexes:**
- Composite: `{ dayIdx: 1, slot: 1 }` (one override per day-slot pair)

**Schema:**
```typescript
{
  dayIdx:        number         // 0–6 (Sunday to Saturday)
  slot:          string         // enum: 'breakfast' | 'lunch' | 'dinner'
  
  // All fields optional; only set fields override; others use baseline default
  name:          string|undefined
  description:   string|undefined
  calories:      number|undefined
  rating:        number|undefined
  isVeg:         boolean|undefined
  loved:         boolean|undefined
  tags:          string[]|undefined
  imageUrl:      string|undefined   // Cloudinary URL
  
  createdAt:     Date
  updatedAt:     Date
}
```

**Design:**
- Sparse: only fields present in override apply; rest inherit from hardcoded WEEKLY_MENU baseline
- Frontend merges: baseline + overrides for final menu display
- Admin can edit any field independently

**Implementation:** [server/src/models/MenuOverride.ts](../../server/src/models/MenuOverride.ts)

---

### SkipNotification

**Collection:** `skipnotifications`  
**Indexes:**
- `userId`
- `date`
- `requestedAt` (descending, for sorting in feed)

**Schema:**
```typescript
{
  kind:          string        // enum: 'meal' | 'day'
  userId:        ObjectId      // Ref to User who requested skip
  subscriberName: string       // Snapshot at request time
  groupCode:     string        // Kitchen lookup
  date:          string        // 'YYYY-MM-DD' (local date)
  slot:          string|undefined // 'breakfast' | 'lunch' | 'dinner' (null for full day)
  requestedAt:   number        // Epoch ms
  
  createdAt:     Date
  updatedAt:     Date
}
```

**Purpose:**
- Kitchen notification feed when subscribers skip meals
- Informational only; no automatic meal reduction or refund
- Admin must manually adjust if needed

**Implementation:** [server/src/models/SkipNotification.ts](../../server/src/models/SkipNotification.ts)

---

### UserActivity

**Collection:** `useractivities`  
**Indexes:**
- `userId`
- `kind`
- `at` (descending, for timeline feed)

**Schema:**
```typescript
{
  userId:        ObjectId      // Ref to User
  kind:          string        // enum: 'register' | 'login' | 'profile_completed'
  
  name:          string        // Snapshot of user.name at event time
  email:         string        // Snapshot (lowercase, trimmed)
  phone:         string        // Snapshot; empty if not set
  ipAddress:     string        // Best-effort; empty if unavailable
  userAgent:     string        // Browser/client string (capped at 300 chars); empty if missing
  
  at:            number        // Epoch ms when event occurred (index)
  // No timestamps; `at` is canonical
}
```

**Kinds:**
- `register` — First login (new User doc created)
- `login` — Returning user (existing Google sub)
- `profile_completed` — User added phone after initial signup

**Purpose:**
- Admin auth event log / new user feed
- Snapshots field values at event time so feed stays meaningful even if user later changes details

**Implementation:** [server/src/models/UserActivity.ts](../../server/src/models/UserActivity.ts)

---

## Data Relationships

### Subscription ↔ User
- **1:1 cardinality** — Each user has at most one active subscription (unique index on userId)
- **Lookups:** Find subscription by userId; populate user details

### Subscription ↔ Payment
- **1:N relationship** — One subscription can have many Payment submissions (if rejected, user resubmits)
- **Latest Approved:** Subscription.paymentId points to the latest approved Payment (audit)

### Payment ↔ PaymentAudit
- **1:N relationship** — One Payment has one audit row (approval or rejection)
- **Immutable:** Audit never updated; only written once

### Subscription ↔ SkipNotification
- **1:N relationship** — Skips create notifications; many skips per subscription

### Subscription ↔ MenuOverride
- **N:M relationship** — Overrides apply globally to all subscriptions; only read-side

### User ↔ Kitchen
- **N:M relationship** — Implicit; subscriptions link users to kitchens via groupCode

---

## Constraints & Validation

### User
- `googleSub` — Must not be empty (required, unique)
- `email` — Must not be empty (required, unique, lowercased)
- `phone` — If set, must be unique (partial index: only non-empty strings allowed to collide on null/undefined)

### Subscription
- `userId` — Must reference existing User (foreign key)
- `planId` — Must be in [PlanEnum](../../server/src/models/Subscription.ts#L5)
- `billingCycleId` — Must be in [CycleEnum](../../server/src/models/Subscription.ts#L6-L15)
- `status` — Must be in [StatusEnum](../../server/src/models/Subscription.ts#L32)
- `today[slot]` — Each must be in [MealStatusEnum](../../server/src/models/Subscription.ts#L3)
- `startedAt`, `cycleStartedAt`, `expiresAt` — 0 while pending; set on approval
- `totalMeals` — Computed at creation; never null

### Payment
- `amount` — Must be ≥ 1
- `utr` — Must be unique globally (no reuse)
- `status` — Must be in [StatusEnum](../../server/src/models/Payment.ts#L14)
- `expiresAt` — Auto-reject if elapsed; immutable

### MenuOverride
- `dayIdx` — Must be 0–6
- `slot` — Must be in ['breakfast', 'lunch', 'dinner']
- Composite unique: (dayIdx, slot)

### SkipNotification
- `kind` — Must be 'meal' or 'day'
- `date` — Must be 'YYYY-MM-DD' format

---

## Indexes Summary

| Collection | Field(s) | Type | Reason |
|-----------|---------|------|--------|
| **users** | googleSub | unique | OAuth key |
| | email | unique | Secondary identifier |
| | phone | unique (partial) | Delivery contact; optional |
| **subscriptions** | userId | unique | One per user |
| | groupCode | index | Group joins |
| | status | index | Filter active/expired |
| **payments** | orderRef | unique | Human-readable ref |
| | utr | unique | Bank transaction ref |
| | userId | index | User payment history |
| | subscriptionId | index | Find payment for sub |
| | status | index | Admin queue filtering |
| **paymentaudits** | paymentId | index | Audit trail lookup |
| | subscriptionId | index | Audit by subscription |
| | adminId | index | Audits by admin |
| | at | index | Timeline queries |
| **kitchens** | code | unique | Kitchen ID |
| | area | index | Delivery area filter |
| **menuoverrides** | (dayIdx, slot) | unique | Composite key |
| **skipnotifications** | userId | index | User skips |
| | date | index | Date-based queries |
| | requestedAt | index | Reverse chrono sort |
| **useractivities** | userId | index | User event log |
| | kind | index | Filter by event type |
| | at | index | Timeline order |

---

## Migration & Schema Management

**Current State:** IMPLEMENTED  
**Schema Definition:** Mongoose schemas (no separate migrations)  
**Changes:**
- Schema updates via Mongoose version bump + code deploy
- Phone index migration: One-time script [server/src/fix-phone-index.ts](../../server/src/fix-phone-index.ts) handles old-to-new index transition
- Seed script: [server/src/seed.ts](../../server/src/seed.ts) (run once per environment)

**Seeding:**
```bash
npm --prefix server run seed
```

**Index Management:**
- `autoIndex: true` in development (auto-syncs indexes)
- `autoIndex: false` in production (manual index creation recommended)

---

## Performance Considerations

### Query Patterns
1. **Find subscription by userId** — Unique index, O(1)
2. **Find payments by userId** — Indexed, O(n) where n = user's payment count (typically 1)
3. **Find payments by status** — Indexed, used by admin payment queue
4. **Find skips by requestedAt** — Indexed, used for admin feed
5. **Find user activities by kind** — Indexed, used for admin activity log

### Write Patterns
1. **Increment mealsServed on QR redeem** — Single document update
2. **Append to history array** — Capped at 50 items (pop oldest)
3. **Append to mealSkips/daySkips** — Arrays grow unbounded (small, OK)
4. **Create PaymentAudit on approval/rejection** — Write-once log

### Scaling Bottlenecks
- **UNKNOWN** — No performance benchmarks or query plans analyzed
- Array operations (mealSkips, daySkips) unbounded; might need pagination at very large scale
- Aggregation queries in admin overview may slow with millions of subscriptions

---

## UNKNOWN / TBD

1. **Backup & Disaster Recovery** — Strategy not documented
2. **Data Retention Policies** — Do old Payment records get archived? Do user deletions cascade?
3. **Change Streams / Real-time Sync** — Admin dashboard polls; no change streams observed
4. **Sharding** — No sharding strategy documented; Atlas auto-sharding used in cloud
5. **TTL Indexes** — No auto-expiring documents (e.g., old UserActivity kept forever)
