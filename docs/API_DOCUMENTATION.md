# API Documentation

## Overview

**Base URL:** `/api`  
**Authentication:** JWT Bearer token in `Authorization` header (except public endpoints)  
**Response Format:** JSON  
**Content-Type:** `application/json`  

### Authentication

Protected endpoints require:
```http
Authorization: Bearer <JWT-token>
```

Token is obtained via `POST /api/auth/google` and stored in browser localStorage as `kf.token`.

### Error Responses

All error responses follow this shape:
```json
{
  "error": "Human-readable error message",
  "details": {
    "reason": "machine-readable-reason-code"
  }
}
```

Common status codes:
- **400** — Bad Request (invalid input, validation error)
- **401** — Unauthorized (missing/invalid token)
- **403** — Forbidden (insufficient permissions, e.g., not admin)
- **404** — Not Found
- **409** — Conflict (e.g., duplicate, invalid state transition)
- **503** — Service Unavailable (config missing, e.g., Cloudinary)

---

## Authentication

### POST /api/auth/google

Sign in via Google OAuth 2.0.

**Request:**
```json
{
  "credential": "<Google-ID-token>"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "picture": "https://...",
    "phone": "+919876543210",
    "isAdmin": false,
    "address": {
      "line1": "Room 101, Shanthi PG",
      "area": "Velachery",
      "city": "Chennai"
    },
    "allergens": ["nuts"],
    "parentReport": false,
    "notifications": true,
    "createdAt": 1725196800000
  }
}
```

**Error Cases:**
- `401` — Invalid Google credential (signature fail, expired, audience mismatch)
- `401` — Email not verified in Google account
- `503` — Google sign-in not configured (GOOGLE_CLIENT_ID missing)

**Implementation:** [server/src/routes/auth.ts:35](../../server/src/routes/auth.ts#L35)

---

## User & Profile

### GET /api/me

Fetch current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "picture": "https://...",
    "phone": "+919876543210",
    "isAdmin": false,
    "address": {
      "line1": "Room 101, Shanthi PG",
      "area": "Velachery",
      "city": "Chennai"
    },
    "allergens": ["nuts", "milk"],
    "parentReport": false,
    "notifications": true,
    "createdAt": 1725196800000
  }
}
```

**Implementation:** [server/src/routes/me.ts:15](../../server/src/routes/me.ts#L15)

---

### PATCH /api/me

Update current user profile.

**Headers:** `Authorization: Bearer <token>`

**Request:** (all fields optional)
```json
{
  "name": "John Doe",
  "phone": "+919876543210",
  "picture": "https://...",
  "address": {
    "line1": "Room 101, Shanthi PG",
    "area": "Velachery",
    "city": "Chennai"
  },
  "pgName": "Shanthi PG",
  "allergens": ["nuts", "milk"],
  "parentReport": true,
  "notifications": false,
  "rating": 4.5
}
```

**Response:** `200 OK` (same shape as GET /api/me)

**Side Effects:**
- If this is the user's first phone entry (was unset, now set), a `profile_completed` activity is logged.
- [server/src/routes/me.ts:22-54](../../server/src/routes/me.ts#L22-L54)

---

## Subscriptions

### GET /api/subscription

Fetch current user's subscription (if any) with payment instructions if pending.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "subscription": {
    "id": "60c0f93e2d1f8a0015a8b9c1",
    "planId": "squad",
    "groupCode": "BW-SQUAD-AX7K",
    "groupSize": 5,
    "billingCycleId": "monthly-31",
    "startedAt": 1725196800000,
    "cycleStartedAt": 1725196800000,
    "expiresAt": 1728075600000,
    "totalMeals": 270,
    "mealsServed": 45,
    "status": "active",
    "today": {
      "breakfast": "pending",
      "lunch": "served",
      "dinner": "pending"
    },
    "history": [
      {
        "scannedAt": 1725283200000,
        "day": 2,
        "slot": "lunch",
        "mealName": "Paneer Butter Masala"
      }
    ],
    "pause": null,
    "mealSkips": [
      {
        "id": "ms_2024-01-20_abc123",
        "date": "2024-09-20",
        "slot": "breakfast",
        "requestedAt": 1725196800000
      }
    ],
    "daySkips": [
      {
        "id": "ds_2024-01-21_xyz789",
        "date": "2024-09-21",
        "requestedAt": 1725196800000
      }
    ]
  },
  "paymentInstructions": null
}
```

If `status === "pending_payment"`, `paymentInstructions` is:
```json
{
  "paymentInstructions": {
    "orderRef": "BWL-A1B2C3D4",
    "amount": 3375,
    "upiId": "business@sbi",
    "businessName": "Bowled",
    "upiUri": "upi://pay?pa=business@sbi&pn=Bowled&am=3375&tn=BWL-A1B2C3D4&cu=INR",
    "submitExpiresAt": 1725369600000
  }
}
```

**Behavior:**
- If no subscription exists, returns `{ subscription: null, paymentInstructions: null }`
- On every GET, checks if subscription has expired and flips status to `expired` if needed
- [server/src/routes/subscription.ts:166](../../server/src/routes/subscription.ts#L166)

---

### POST /api/subscription

Create a new subscription (originator or group joiner).

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "planId": "squad",
  "billingCycleId": "monthly-31",
  "groupCode": "BW-SQUAD-AX7K"
}
```

**Fields:**
- `planId` (required) — `"solo" | "squad" | "floor"`
- `billingCycleId` (optional, default: `"monthly-31"`) — See [plans](../../src/data/plans.ts)
- `groupCode` (optional) — If provided, joins existing group; otherwise creates new subscription

**Response:** `201 Created`

**Originator (no groupCode):**
```json
{
  "subscription": {
    "status": "pending_payment",
    "startedAt": 0,
    "cycleStartedAt": 0,
    "expiresAt": 0,
    ...
  },
  "paymentInstructions": {
    "orderRef": "BWL-60C0F93E",
    "amount": 3375,
    "upiId": "business@sbi",
    "businessName": "Bowled",
    "upiUri": "upi://pay?pa=...",
    "submitExpiresAt": 1725369600000
  }
}
```

**Joiner (groupCode provided):**
```json
{
  "subscription": {
    "status": "active",
    "startedAt": 1725196800000,
    "cycleStartedAt": 1725196800000,
    "expiresAt": 1728075600000,
    ...
  },
  "paymentInstructions": null
}
```

**Error Cases:**
- `404` — Group with that code doesn't exist
- `409` — User already has a subscription (active or pending)
- `409` — Group belongs to Solo subscriber (cannot join)
- `503` — UPI not configured (BUSINESS_UPI_ID missing)

**Pricing Logic:**
- Per-meal price determined by: tier override → cycle override → plan tier
- Total = pricePerMeal × mealsPerDay × cycleLength × groupMin
- GroupSize is recomputed across all members
- [server/src/routes/subscription.ts:193-258](../../server/src/routes/subscription.ts#L193-L258)

---

### PATCH /api/subscription

Change billing cycle for active subscription.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "billingCycleId": "weekly-no-weekend"
}
```

**Response:** `200 OK`
```json
{
  "subscription": {
    ...
    "billingCycleId": "weekly-no-weekend",
    ...
  }
}
```

**Error Cases:**
- `404` — No subscription found
- [server/src/routes/subscription.ts:260-270](../../server/src/routes/subscription.ts#L260-L270)

---

### DELETE /api/subscription

Cancel subscription. Cleans up pending payments.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "ok": true
}
```

**Side Effects:**
- Deletes subscription
- Deletes any pending payments (`pending_verification` status)
- User can resubscribe immediately
- [server/src/routes/subscription.ts:272-279](../../server/src/routes/subscription.ts#L272-L279)

---

### POST /api/subscription/skip-meal

Request to skip a single meal.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "date": "2024-09-25",
  "slot": "breakfast"
}
```

**Response:** `200 OK`
```json
{
  "subscription": {
    ...
    "mealSkips": [
      {
        "id": "ms_2024-09-25_xyz789",
        "date": "2024-09-25",
        "slot": "breakfast",
        "requestedAt": 1725196800000
      }
    ]
    ...
  }
}
```

**Validation:**
- Subscription must exist and status be `active`
- Billing cycle must be monthly (skips only on monthly)
- Date must be today or future
- Cutoff times:
  - Breakfast: 21:00 previous day
  - Lunch: 09:00 same day
  - Dinner: 12:00 same day
- Skip limit: 5 per billing cycle
- No duplicate skip for same slot/date
- No full-day skip on the same date

**Error Cases:**
- `404` — No subscription
- `409` — Subscription not active
- `409` — Not a monthly billing cycle
- `409` — Date in the past
- `409` — Cutoff passed for this meal
- `409` — Skip limit reached
- `409` — Duplicate skip exists

**Side Effects:**
- Creates SkipNotification doc for kitchen
- [server/src/routes/subscription.ts:281-324](../../server/src/routes/subscription.ts#L281-L324)

---

### POST /api/subscription/skip-day

Request to skip an entire day.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "date": "2024-09-25"
}
```

**Response:** `200 OK`
```json
{
  "subscription": {
    ...
    "daySkips": [
      {
        "id": "ds_2024-09-25_abc123",
        "date": "2024-09-25",
        "requestedAt": 1725196800000
      }
    ]
    ...
  }
}
```

**Validation:**
- Subscription must be active + monthly cycle
- Date must be today or future
- Full-day skips must be requested by **previous day EOD** (cutoff)
- Limit: 3 per billing cycle
- No duplicate day skip

**Error Cases:**
- `404` — No subscription
- `409` — Subscription not active
- `409` — Not monthly
- `409` — Date in past
- `409` — Cutoff passed (must request by EOD previous day)
- `409` — Limit reached
- `409` — Duplicate exists

**Side Effects:**
- Creates SkipNotification
- [server/src/routes/subscription.ts:326-365](../../server/src/routes/subscription.ts#L326-L365)

---

### POST /api/subscription/pause

Pause subscription for a date range (subscriber).

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "from": "2024-09-25",
  "to": "2024-10-02"
}
```

**Response:** `200 OK`
```json
{
  "subscription": {
    ...
    "pause": {
      "from": 1725196800000,
      "to": 1725628800000
    }
    ...
  }
}
```

**Note:** `pause` is an orthogonal field; subscription status remains `active`. UI maps active + pause = paused state.

---

### POST /api/subscription/resume

Resume a paused subscription.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "subscription": {
    ...
    "pause": null,
    ...
  }
}
```

---

## Payments

### POST /api/payments

Submit payment proof (screenshot + UTR).

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "utr": "311654891234",
  "screenshotUrl": "https://res.cloudinary.com/bowled/image/upload/v1725196800/payments/507f1f77bcf86cd799439011/xyz.jpg"
}
```

**Response:** `201 Created`
```json
{
  "payment": {
    "id": "60c0f93e2d1f8a0015a8b9c1",
    "orderRef": "BWL-60C0F93E",
    "amount": 3375,
    "utr": "311654891234",
    "screenshotUrl": "https://res.cloudinary.com/bowled/image/upload/v1725196800/...",
    "status": "pending_verification",
    "submittedAt": 1725196800000,
    "reviewedAt": null,
    "rejectionReason": null
  }
}
```

**Validation:**
- User must have a subscription in `pending_payment` status
- UTR must be globally unique (no reuse across all payments)
- Submit window: 48 hours from subscription creation
- No other payment already pending_verification for this subscription

**Error Cases:**
- `404` — No subscription found
- `409` — Subscription not in pending_payment status
- `409` — Submit window expired (auto-expires subscription to `expired`)
- `409` — UTR already used elsewhere
- `409` — Another payment already pending review for this subscription

**Auto-Expiry:**
- Payment expires 7 days after submission
- Admin must review within 7 days or it auto-rejects
- [server/src/routes/payments.ts:28-80](../../server/src/routes/payments.ts#L28-L80)

---

### GET /api/payments/mine

Fetch user's payment history.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "payments": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c1",
      "orderRef": "BWL-60C0F93E",
      "amount": 3375,
      "utr": "311654891234",
      "screenshotUrl": "https://...",
      "status": "approved",
      "submittedAt": 1725196800000,
      "reviewedAt": 1725283200000,
      "rejectionReason": null
    }
  ]
}
```

**Sorted:** Most recent first (submittedAt descending)

---

## QR & Scanning

### GET /api/qr/token

Mint a short-lived scan token for the QR code.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 60
}
```

**Behavior:**
- Token valid for 60 seconds
- Frontend refreshes every 30 seconds (calls this endpoint again)
- Prevents stale QR screenshots from being reused by attackers
- [server/src/routes/qr.ts:22-26](../../server/src/routes/qr.ts#L22-L26)

---

### POST /api/qr/redeem

Redeem a QR scan (rider/delivery person).

**Request:** (No auth header needed; token is the auth)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "slot": "lunch",
  "mealName": "Paneer Butter Masala"
}
```

**Fields:**
- `token` (required) — QR token from GET /api/qr/token
- `slot` (optional) — `"breakfast" | "lunch" | "dinner"`. If omitted, picks first pending meal.
- `mealName` (optional) — Meal name to record in history

**Response:** `200 OK`
```json
{
  "ok": true,
  "slot": "lunch",
  "subscriberId": "507f1f77bcf86cd799439011",
  "mealsServed": 45,
  "mealsRemaining": 225
}
```

**Validation:**
- Token must be valid JWT, not expired, type = `qr-scan`
- Subscription must exist for the user in token
- Subscription status must be `active`
- mealsServed < totalMeals
- today[slot] must be `pending`
- No meal can be served twice

**Side Effects:**
- Marks today[slot] = `served`
- Increments mealsServed
- Adds to history (keeps last 50 scans)
- If history exceeds 50 entries, oldest is dropped
- `subscriberId` returned so admin UI can find and update the matching delivery row

**Error Cases:**
- `401` — Token expired or invalid
- `401` — Wrong token type
- `404` — No subscription found
- `409` — Subscription not active
- `409` — No meals left to serve
- `409` — No pending meal for the requested slot
- `409` — Meal already served/skipped
- [server/src/routes/qr.ts:38-92](../../server/src/routes/qr.ts#L38-L92)

---

## Menu

### GET /api/menu/overrides

Fetch menu overrides (public endpoint).

**Response:** `200 OK`
```json
{
  "overrides": [
    {
      "dayIdx": 0,
      "slot": "breakfast",
      "name": "Idli & Sambar",
      "description": "Soft steamed rice cakes with spicy lentil stew",
      "calories": 350,
      "rating": 4.5,
      "isVeg": true,
      "loved": true,
      "tags": ["vegan", "light"],
      "imageUrl": "https://res.cloudinary.com/bowled/image/upload/..."
    }
  ]
}
```

**Behavior:**
- Only returns fields that were explicitly set in MenuOverride
- Frontend merges these onto the hardcoded WEEKLY_MENU baseline
- Empty overrides = use baseline menu
- [server/src/routes/menu.ts:12-28](../../server/src/routes/menu.ts#L12-L28)

---

### PATCH /api/menu/admin/:dayIdx/:slot

Upsert menu item (admin only).

**Headers:** `Authorization: Bearer <token>` (admin required)

**URL Parameters:**
- `dayIdx` — 0–6 (Sunday to Saturday)
- `slot` — `breakfast | lunch | dinner`

**Request:** (all fields optional)
```json
{
  "name": "Idli & Sambar",
  "description": "Soft steamed rice cakes with spicy lentil stew",
  "calories": 350,
  "rating": 4.5,
  "isVeg": true,
  "loved": true,
  "tags": ["vegan", "light"],
  "imageUrl": "https://res.cloudinary.com/bowled/image/upload/..."
}
```

**Response:** `200 OK`
```json
{
  "override": {
    "dayIdx": 0,
    "slot": "breakfast",
    "name": "Idli & Sambar",
    ...
  }
}
```

**Behavior:**
- Creates or updates MenuOverride doc
- Only fields in the request are set; unset fields use default (undefined)
- Sparse design: only edits present in request are applied; baseline fills the rest
- [server/src/routes/menu.ts:31-60](../../server/src/routes/menu.ts#L31-L60)

---

## Groups

### GET /api/group/:code

Preview a group (public endpoint).

**URL Parameters:**
- `code` — Group code (e.g., `BW-SQUAD-AX7K`)

**Response:** `200 OK`
```json
{
  "group": {
    "groupCode": "BW-SQUAD-AX7K",
    "planId": "squad",
    "billingCycleId": "monthly-31",
    "groupSize": 5,
    "area": "Velachery",
    "members": [
      {
        "firstName": "John",
        "joinedAt": 1725196800000
      },
      {
        "firstName": "Jane",
        "joinedAt": 1725283200000
      }
    ]
  }
}
```

**Behavior:**
- Returns first 8 members
- First names only (PII protection)
- Allows prospective members to see group before joining
- [server/src/routes/group.ts:14-40](../../server/src/routes/group.ts#L14-L40)

---

## Upload

### POST /api/upload/image

Upload image to Cloudinary (admin only).

**Headers:** `Authorization: Bearer <token>` (admin required)

**Request:**
```json
{
  "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/...",
  "folder": "menu"
}
```

**Fields:**
- `data` (required) — Base64 data URI
- `folder` (optional, default: `bowled`) — Cloudinary subfolder

**Response:** `200 OK`
```json
{
  "url": "https://res.cloudinary.com/bowled/image/upload/v1725196800/menu/xyz.jpg",
  "publicId": "menu/xyz",
  "width": 1920,
  "height": 1080
}
```

**Error Cases:**
- `503` — Cloudinary not configured
- [server/src/routes/upload.ts:15-22](../../server/src/routes/upload.ts#L15-L22)

---

### POST /api/upload/payment-screenshot

Upload payment screenshot (any authenticated user).

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/..."
}
```

**Response:** `200 OK`
```json
{
  "url": "https://res.cloudinary.com/bowled/image/upload/v1725196800/payments/507f1f77bcf86cd799439011/xyz.jpg",
  "publicId": "payments/507f1f77bcf86cd799439011/xyz",
  "width": 1080,
  "height": 1920
}
```

**Behavior:**
- Folder is forced to `payments/{userId}` server-side (users cannot write to admin folders)
- Same response as /image endpoint for client reuse
- [server/src/routes/upload.ts:32-40](../../server/src/routes/upload.ts#L32-L40)

---

## Admin

All admin routes require `Authorization: Bearer <token>` with `isAdmin: true`.

### GET /api/admin/overview

Admin dashboard KPIs and stats.

**Response:** `200 OK`
```json
{
  "kpis": {
    "totalSubscribers": 42,
    "totalUsers": 120,
    "active": 35,
    "paused": 5,
    "monthRevenue": 250000,
    "avgRating": 4.3
  },
  "kitchens": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c1",
      "name": "Chef's Kitchen",
      "area": "Velachery",
      "chef": "Ramesh Kumar",
      "chefPhone": "+919876543210",
      "capacityPerDay": 100,
      "todaysLoad": 78,
      "rating": 4.6,
      "specialty": "South Indian",
      "fssaiGrade": "A"
    }
  ],
  "skipNotifications": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c2",
      "kind": "meal",
      "subscriberId": "507f1f77bcf86cd799439011",
      "subscriberName": "John Doe",
      "groupCode": "BW-SQUAD-AX7K",
      "date": "2024-09-25",
      "slot": "breakfast",
      "requestedAt": 1725196800000
    }
  ],
  "recentActivities": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c3",
      "userId": "507f1f77bcf86cd799439011",
      "kind": "register",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+919876543210",
      "ipAddress": "203.0.113.45",
      "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)...",
      "at": 1725196800000
    }
  ]
}
```

**Calculations:**
- `active` — subscribers with status=active AND no pause
- `paused` — status=active AND pause window set
- `monthRevenue` — sum of (planPrice × 3) for all active subscribers (assumes 30-day month)
- `avgRating` — average of all users' rating field

**Limits:** Skip notifications (50), activities (20)

---

### GET /api/admin/users

List all registered users (subscribers + non-subscribers + admins).

**Response:** `200 OK`
```json
{
  "users": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+919876543210",
      "picture": "https://...",
      "isAdmin": false,
      "area": "Velachery",
      "pgName": "Shanthi PG",
      "createdAt": 1725196800000
    }
  ]
}
```

**Sorted:** Most recent first (createdAt descending)

---

### GET /api/admin/subscribers

List all active subscribers (excludes pending_payment).

**Response:** `200 OK`
```json
{
  "subscribers": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c1",
      "userId": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phone": "+919876543210",
      "area": "Velachery",
      "pgName": "Shanthi PG",
      "planId": "squad",
      "groupCode": "BW-SQUAD-AX7K",
      "joinedAt": 1725196800000,
      "daysIn": 15,
      "mealsServed": 45,
      "rating": 4.5,
      "status": "active",
      "allergens": ["nuts"]
    }
  ]
}
```

**Status Mapping:**
- Model `pending_payment` → excluded from list
- Model `expired` → status `"churned"`
- Model `active` + `pause=null` → status `"active"`
- Model `active` + `pause` set → status `"paused"`

---

### GET /api/admin/subscribers/:id

Fetch one subscriber detail.

**URL Parameters:**
- `id` — Subscription._id

**Response:** `200 OK`
```json
{
  "subscriber": {
    "id": "60c0f93e2d1f8a0015a8b9c1",
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "phone": "+919876543210",
    "area": "Velachery",
    "pgName": "Shanthi PG",
    "planId": "squad",
    "groupCode": "BW-SQUAD-AX7K",
    "joinedAt": 1725196800000,
    "daysIn": 15,
    "mealsServed": 45,
    "mealSkips": [
      {
        "id": "ms_2024-09-25_abc123",
        "date": "2024-09-25",
        "slot": "breakfast",
        "requestedAt": 1725196800000
      }
    ],
    "daySkips": [
      {
        "id": "ds_2024-09-26_xyz789",
        "date": "2024-09-26",
        "requestedAt": 1725196800000
      }
    ],
    "rating": 4.5,
    "status": "active",
    "allergens": ["nuts"],
    "pause": {
      "from": 1725196800000,
      "to": 1725628800000
    }
  }
}
```

---

### PATCH /api/admin/subscribers/:id/status

Change subscriber status.

**URL Parameters:**
- `id` — Subscription._id

**Request:**
```json
{
  "status": "paused"
}
```

**Response:** `200 OK`
```json
{
  "ok": true
}
```

**Status Transitions:**
- `"active"` → Sets model status=active, pause=null
- `"paused"` → Sets model status=active, pause={ from: now, to: now + 7 days }
- `"churned"` → Sets model status=expired, pause=null

---

### GET /api/admin/payments

List payment submissions (queue).

**Query Parameters:**
- `status` — `pending_verification | approved | rejected | all` (default: `pending_verification`)

**Response:** `200 OK`
```json
{
  "payments": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c1",
      "orderRef": "BWL-60C0F93E",
      "amount": 3375,
      "utr": "311654891234",
      "screenshotUrl": "https://...",
      "status": "pending_verification",
      "submittedAt": 1725196800000,
      "reviewedAt": null,
      "rejectionReason": null,
      "planId": "squad",
      "billingCycleId": "monthly-31",
      "expiresAt": 1725628800000,
      "user": {
        "id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "phone": "+919876543210",
        "area": "Velachery",
        "pgName": "Shanthi PG"
      }
    }
  ]
}
```

**Sorted:** Most recent first (submittedAt descending). Limit 200.

---

### POST /api/admin/payments/:id/approve

Approve payment and activate subscription.

**URL Parameters:**
- `id` — Payment._id

**Response:** `200 OK`
```json
{
  "payment": {
    "id": "60c0f93e2d1f8a0015a8b9c1",
    "orderRef": "BWL-60C0F93E",
    "amount": 3375,
    "utr": "311654891234",
    "screenshotUrl": "https://...",
    "status": "approved",
    "submittedAt": 1725196800000,
    "reviewedAt": 1725283200000,
    "rejectionReason": null
  }
}
```

**Side Effects:**
- Marks Payment → `approved`, sets reviewedAt, reviewedBy
- Marks linked Subscription → `active`, sets startedAt, cycleStartedAt, expiresAt = now + 30d
- Resets today's meal statuses to all `pending`
- Creates immutable PaymentAudit entry
- **Idempotent:** If already approved, returns current state

**Error Cases:**
- `404` — Payment not found
- `409` — Payment already rejected (cannot reverse rejection)
- [server/src/routes/admin.ts:261-320](../../server/src/routes/admin.ts#L261-L320)

---

### POST /api/admin/payments/:id/reject

Reject payment. Subscription remains in `pending_payment`.

**URL Parameters:**
- `id` — Payment._id

**Request:**
```json
{
  "reason": "UTR not found in bank records"
}
```

**Response:** `200 OK`
```json
{
  "payment": {
    "id": "60c0f93e2d1f8a0015a8b9c1",
    "status": "rejected",
    "submittedAt": 1725196800000,
    "reviewedAt": 1725283200000,
    "rejectionReason": "UTR not found in bank records"
  }
}
```

**Side Effects:**
- Marks Payment → `rejected`, sets reviewedAt, reviewedBy, rejectionReason
- Linked Subscription remains `pending_payment`
- User can resubmit with a different UTR
- Creates PaymentAudit entry
- **Idempotent:** If already rejected, returns current state

**Error Cases:**
- `404` — Payment not found
- `409` — Payment already approved (cannot reverse approval)

---

### GET /api/admin/activities

Fetch auth event log.

**Query Parameters:**
- `limit` — Max number of entries (default 100, max 200, min 1)

**Response:** `200 OK`
```json
{
  "activities": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c1",
      "userId": "507f1f77bcf86cd799439011",
      "kind": "register",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+919876543210",
      "ipAddress": "203.0.113.45",
      "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)...",
      "at": 1725196800000
    }
  ]
}
```

**Kinds:**
- `register` — First login (new User created)
- `login` — Returning user
- `profile_completed` — User added phone number

**Sorted:** Most recent first (at descending)

---

### GET /api/admin/skip-notifications

Fetch skip notifications (feed of meal/day skips).

**Response:** `200 OK`
```json
{
  "skipNotifications": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c1",
      "kind": "meal",
      "userId": "507f1f77bcf86cd799439011",
      "subscriberName": "John Doe",
      "groupCode": "BW-SQUAD-AX7K",
      "date": "2024-09-25",
      "slot": "breakfast",
      "requestedAt": 1725196800000
    }
  ]
}
```

**Sorted:** Most recent first (requestedAt descending). Limit 100.

---

### GET /api/admin/kitchens

List all kitchens.

**Response:** `200 OK`
```json
{
  "kitchens": [
    {
      "id": "60c0f93e2d1f8a0015a8b9c1",
      "name": "Chef's Kitchen",
      "area": "Velachery",
      "chef": "Ramesh Kumar",
      "chefPhone": "+919876543210",
      "capacityPerDay": 100,
      "todaysLoad": 78,
      "rating": 4.6,
      "specialty": "South Indian",
      "fssaiGrade": "A"
    }
  ]
}
```

**Sorted:** By area ascending

---

## Health Check

### GET /api/health

Service health check (no auth).

**Response:** `200 OK`
```json
{
  "ok": true,
  "service": "bowled-server",
  "env": "production"
}
```

---

## Conventions

### Request Validation
- All endpoints validate input via Zod schemas [server/src/lib/schemas.ts](../../server/src/lib/schemas.ts)
- Invalid input returns `400 Bad Request`

### Pagination
- No pagination implemented
- Most list endpoints have hard limits (50–200 records)

### Timestamps
- All timestamps are epoch milliseconds (not ISO 8601)
- Stored as `Number` in MongoDB

### Meal Status Values
```
"pending"  — Not yet served/skipped
"served"   — Delivered and marked at delivery
"skipped"  — Subscriber requested skip
```

### Subscription Status Values
```
"pending_payment" — Awaiting admin approval (payment submitted)
"active"          — Live; can scan meals
"expired"         — Window elapsed or manually churned
```

### Errors
- Machine-readable reason codes in `details.reason`
- See individual endpoint docs for specific codes
