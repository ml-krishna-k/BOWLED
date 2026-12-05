# System Architecture

## Overview

**Bowled** is a meal subscription delivery platform targeting college students and hostel residents. It enables group-based meal subscriptions with flexible billing cycles, admin-driven payment verification, QR-based meal scanning at delivery, and skip management.

**Tech Stack:**
- **Frontend:** React 19, TypeScript, React Router 7, TailwindCSS, Vite
- **Backend:** Node.js (ES modules), Express 5, TypeScript, Mongoose 8
- **Database:** MongoDB (Atlas or self-hosted)
- **Auth:** Google OAuth 2.0, JWT session tokens
- **File Storage:** Cloudinary
- **Payments:** Manual UPI with screenshot verification

---

## Repository Structure

```
bowled/
├── src/                          # Frontend (React)
│   ├── pages/                    # Route pages
│   │   ├── auth/                 # Google OAuth login
│   │   ├── app/                  # Authenticated user flows
│   │   └── admin/                # Admin dashboard
│   ├── components/               # Reusable UI components
│   ├── context/                  # React contexts (Auth, Subscription, Admin)
│   ├── lib/                      # Utilities (API client, auth, payments, etc.)
│   ├── data/                     # Static data (plans, menu, FAQs, testimonials)
│   ├── types/                    # TypeScript types
│   └── router.tsx                # React Router config
├── server/src/                   # Backend (Node.js/Express)
│   ├── routes/                   # API endpoints
│   ├── models/                   # MongoDB schemas (Mongoose)
│   ├── middleware/               # Auth, error handling, rate limiting
│   ├── lib/                      # Business logic (pricing, validation, etc.)
│   ├── index.ts                  # Express app setup
│   ├── config.ts                 # Environment config loader
│   └── db.ts                     # MongoDB connection
├── public/                       # Static assets
├── dist/                         # Built frontend (Vite output)
├── package.json                  # Root scripts (dev:all, build, etc.)
└── server/package.json           # Server dependencies
```

---

## Architecture Diagram

```mermaid
graph TB
    subgraph Client["Frontend (React)"]
        UI["React Pages"]
        Auth["AuthContext"]
        Sub["SubscriptionContext"]
        API["API Client"]
    end
    
    subgraph Server["Backend (Node.js/Express)"]
        Routes["API Routes"]
        Auth2["Auth Middleware"]
        Services["Business Logic"]
        DB["Mongoose Models"]
    end
    
    subgraph External["External Services"]
        Google["Google OAuth"]
        Cloud["Cloudinary"]
        Mongo["MongoDB"]
    end
    
    Client -->|HTTP/JWT| Routes
    Routes -->|Verify JWT| Auth2
    Routes -->|Read/Write| Services
    Services -->|CRUD| DB
    DB -->|Driver| Mongo
    Auth -->|Google ID Token| Google
    API -->|Image Upload| Cloud
    
    style Client fill:#e1f5ff
    style Server fill:#f3e5f5
    style External fill:#fff3e0
```

---

## Runtime Architecture

### Frontend Bootstrap
1. User navigates to `/` (landing page, public)
2. `AuthProvider` boots: checks localStorage for JWT token
3. If token exists, calls `GET /api/me` to fetch current user
4. On successful auth, `SubscriptionProvider` fetches `GET /api/subscription`
5. Routes check `isAuthenticated` before rendering protected pages

### Backend Bootstrap
1. Load `.env` from repository root (or use env vars)
2. Validate required config (MongoDB URI, Google OAuth client ID, JWT secret)
3. Connect to MongoDB and log authentication status
4. Mount Express middleware (CORS, JSON body parser, logging)
5. Mount API routes at `/api/*`
6. Listen on configured port (default: 4000)

---

## Core Components & Responsibilities

### Frontend Components

| Component | Purpose | File |
|-----------|---------|------|
| **AuthContext** | Manages logged-in user state, login/logout, profile updates | `src/context/AuthContext.tsx` |
| **SubscriptionContext** | Manages user subscription, payments, meal skips, scanning | `src/context/SubscriptionContext.tsx` |
| **AdminContext** | Manages admin views (subscribers, payments, activities) | `src/context/AdminContext.tsx` |
| **Dashboard** | Shows next meal, meals remaining, QR pass, skip options | `src/pages/app/Dashboard.tsx` |
| **SubscriptionPage** | Plan selection, group join, billing cycle picker | `src/pages/app/SubscriptionPage.tsx` |
| **MenuPage** | Weekly rotating menu with admin overrides | `src/pages/app/MenuPage.tsx` |
| **PaymentFlow** | UPI QR display, screenshot upload, verification status | `src/components/app/PaymentFlow.tsx` |
| **AdminOverview** | KPIs, recent skip notifications, user activity feed | `src/pages/admin/Overview.tsx` |
| **AdminPayments** | Queue of pending payment verifications, approve/reject | `src/pages/admin/Payments.tsx` |
| **AdminDeliveries** | QR scanner for meal delivery scanning | `src/pages/admin/Deliveries.tsx` |

### Backend Routes

| Route | Method | Auth | Purpose | File |
|-------|--------|------|---------|------|
| **POST /api/auth/google** | POST | none | Google OAuth login, JWT issuance | `routes/auth.ts` |
| **GET /api/me** | GET | JWT | Fetch current user profile | `routes/me.ts` |
| **PATCH /api/me** | PATCH | JWT | Update user profile (phone, address, etc.) | `routes/me.ts` |
| **GET /api/subscription** | GET | JWT | Fetch user's subscription + payment instructions | `routes/subscription.ts` |
| **POST /api/subscription** | POST | JWT | Create subscription (originator or joiner) | `routes/subscription.ts` |
| **PATCH /api/subscription** | PATCH | JWT | Change billing cycle | `routes/subscription.ts` |
| **DELETE /api/subscription** | DELETE | JWT | Cancel subscription | `routes/subscription.ts` |
| **POST /api/subscription/skip-meal** | POST | JWT | Request meal skip | `routes/subscription.ts` |
| **POST /api/subscription/skip-day** | POST | JWT | Request full-day skip | `routes/subscription.ts` |
| **POST /api/payments** | POST | JWT | Submit payment (UTR + screenshot) | `routes/payments.ts` |
| **GET /api/payments/mine** | GET | JWT | Fetch user's payment history | `routes/payments.ts` |
| **GET /api/qr/token** | GET | JWT | Mint short-lived scan token | `routes/qr.ts` |
| **POST /api/qr/redeem** | POST | none | Redeem QR (rider scans) | `routes/qr.ts` |
| **GET /api/menu/overrides** | GET | none | Fetch menu overrides | `routes/menu.ts` |
| **PATCH /api/menu/admin/:dayIdx/:slot** | PATCH | JWT+Admin | Upsert menu item | `routes/menu.ts` |
| **GET /api/group/:code** | GET | none | Preview group before joining | `routes/group.ts` |
| **GET /api/admin/overview** | GET | JWT+Admin | Admin KPIs and stats | `routes/admin.ts` |
| **GET /api/admin/users** | GET | JWT+Admin | List all registered users | `routes/admin.ts` |
| **GET /api/admin/subscribers** | GET | JWT+Admin | List active subscribers (excl. pending) | `routes/admin.ts` |
| **GET /api/admin/subscribers/:id** | GET | JWT+Admin | Fetch one subscriber detail | `routes/admin.ts` |
| **PATCH /api/admin/subscribers/:id/status** | PATCH | JWT+Admin | Change subscriber status (active/paused/churned) | `routes/admin.ts` |
| **GET /api/admin/payments** | GET | JWT+Admin | List payment submissions (queue) | `routes/admin.ts` |
| **POST /api/admin/payments/:id/approve** | POST | JWT+Admin | Approve payment, activate subscription | `routes/admin.ts` |
| **POST /api/admin/payments/:id/reject** | POST | JWT+Admin | Reject payment | `routes/admin.ts` |

---

## Data Models

### User
- Google OAuth identity (googleSub, email)
- Profile (name, phone, picture)
- Address (line1, area, city)
- Preferences (allergens, notifications)
- Admin flag
- [server/src/models/User.ts](../../server/src/models/User.ts)

### Subscription
- One per user (unique on userId)
- Statuses: `pending_payment` | `active` | `expired`
- Plan tier (solo, squad, floor) + billing cycle
- Group membership (groupCode, groupSize)
- Meal tracking (totalMeals, mealsServed, history)
- Pause window (if paused)
- Skips (mealSkips, daySkips)
- [server/src/models/Subscription.ts](../../server/src/models/Subscription.ts)

### Payment
- Manual UPI payment submission
- Statuses: `pending_verification` | `approved` | `rejected`
- User-uploaded screenshot (Cloudinary URL)
- Bank UTR (unique per transaction)
- 7-day verification window; auto-rejects on expiry
- [server/src/models/Payment.ts](../../server/src/models/Payment.ts)

### Kitchen
- Delivery location/entity
- Chef name, phone, capacity
- Area, specialty, FSSAI grade
- [server/src/models/Kitchen.ts](../../server/src/models/Kitchen.ts)

### MenuOverride
- Sparse edits to the hardcoded weekly menu
- Keyed by (dayIdx, slot)
- Only set fields are applied; rest use defaults
- [server/src/models/MenuOverride.ts](../../server/src/models/MenuOverride.ts)

### PaymentAudit
- Immutable log of admin approve/reject actions
- Snapshot of payment at decision time
- Admin who took action, timestamp, reason
- [server/src/models/PaymentAudit.ts](../../server/src/models/PaymentAudit.ts)

### SkipNotification
- Kitchen notification when subscriber skips a meal/day
- Kind (meal | day), groupCode, date, slot
- [server/src/models/SkipNotification.ts](../../server/src/models/SkipNotification.ts)

### UserActivity
- Auth event log (register | login | profile_completed)
- IP, user-agent, snapshot of user fields
- [server/src/models/UserActivity.ts](../../server/src/models/UserActivity.ts)

---

## Core Data Flows

### 1. Signup & Auth
```
User → Google Login Button
     → Google OAuth 2.0 flow
     → POST /api/auth/google (ID token)
     → Verify token against Google public keys
     → Upsert User (keyed on googleSub)
     → Check if email in ADMIN_EMAILS → auto-promote
     → Issue JWT, return { token, user }
     → Frontend stores JWT in localStorage
```

### 2. Subscription Creation
```
User → Select Plan (solo/squad/floor) + Cycle
     → POST /api/subscription { planId, billingCycleId, groupCode? }
     
[ORIGINATOR PATH]
     → Create Subscription in `pending_payment` status
     → Issue orderRef, compute amount, generate UPI URI
     → Return paymentInstructions (QR, amount, orderRef)
     
[GROUP JOINER PATH]
     → Validate groupCode exists and is not solo
     → Inherit planId + billingCycleId from group originator
     → Create Subscription in `active` status immediately
     → Recalculate groupSize for all members
```

### 3. Payment Submission & Verification
```
[USER SIDE]
User pays via any UPI app with details from QR
     → Screenshots payment receipt
     → Upload screenshot via POST /api/upload/payment-screenshot
     → Cloudinary returns secure_url
     → POST /api/payments { utr, screenshotUrl }
     
[BACKEND VALIDATION]
     → Check subscription exists and status is `pending_payment`
     → Check submit window (48h from creation) hasn't elapsed
     → Check UTR is globally unique (not reused)
     → Create Payment doc in `pending_verification`
     → Set expiresAt = now + 7 days (auto-reject on expiry)

[ADMIN SIDE]
Admin → GET /api/admin/payments (queue)
     → Review screenshot + UTR
     → POST /api/admin/payments/:id/approve
     
[BACKEND APPROVAL]
     → Mark Payment → `approved`
     → Mark Subscription → `active`
     → Set startedAt, cycleStartedAt, expiresAt = now + 30 days
     → Reset today's meal statuses
     → Write PaymentAudit entry
```

### 4. Meal Scanning
```
[SUBSCRIBER SIDE]
User → GET /api/qr/token (short-lived 60s JWT)
    → Frontend encodes token into QR, refreshes every 30s
    → Shows QR on phone screen

[DELIVERY/RIDER SIDE]
Rider scans QR at delivery
    → POST /api/qr/redeem { token, slot?, mealName? }
    → Verify token against JWT secret
    → Find Subscription by user (from token payload)
    → Check status = `active`, mealsServed < totalMeals
    → Mark today[slot] = `served`, increment mealsServed
    → Add to history (keep last 50)
    → Return response with subscriberId for admin UI
```

### 5. Skip Management
```
User requests skip → POST /api/subscription/skip-meal { date, slot }
     → Validate subscription is active + monthly cycle
     → Check cutoff hasn't passed for the slot
     → Check skip limit (5 per cycle)
     → Check no duplicate skip for that slot/date
     → Add to mealSkips array
     → Create SkipNotification (for kitchen)

Admin → GET /api/admin/skip-notifications (sees live feed)
```

---

## Authentication & Authorization

### Google OAuth
- Frontend uses Google Identity Services library (Google Sign-In button)
- User clicks button, Google issues ID token to browser
- Frontend sends ID token to `POST /api/auth/google`
- Backend verifies token against Google's public keys using `google-auth-library`
- Core checks:
  - Signature is valid
  - Audience (aud) matches our OAuth client ID
  - Email is verified (email_verified: true)
  - User exists; sub (Google's stable user ID) is unique key
- [server/src/routes/auth.ts:35-60](../../server/src/routes/auth.ts#L35-L60)

### Session JWT
- Issued after OAuth verification
- Payload: `{ uid, email, isAdmin }`
- TTL: 30 days (configurable via JWT_EXPIRES_IN)
- Stored in browser localStorage as `kf.token`
- Sent on every request as `Authorization: Bearer <token>`
- [server/src/lib/jwt.ts](../../server/src/lib/jwt.ts)

### Admin Promotion
- Emails listed in `ADMIN_EMAILS` env var (comma-separated)
- Auto-promoted to admin on first Google login
- Admin routes protected by `requireAdmin` middleware
- [server/src/middleware/auth.ts:28-34](../../server/src/middleware/auth.ts#L28-L34)

---

## External Integrations

### Google OAuth 2.0
- **Purpose:** User authentication
- **Config:** `GOOGLE_CLIENT_ID` (public; sent to browser) + public JWKS
- **Flow:** Browser → Google sign-in → ID token to `/api/auth/google`
- Docs: https://console.cloud.google.com/apis/credentials

### Cloudinary
- **Purpose:** Image storage (menu photos, payment screenshots)
- **Config:** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`
- **Endpoints:**
  - `POST /api/upload/image` (admin, menu folder)
  - `POST /api/upload/payment-screenshot` (user, payments/{userId} folder)
- Returns: `{ url, publicId, width, height }`
- [server/src/lib/cloudinary.ts](../../server/src/lib/cloudinary.ts)

### MongoDB
- **Connection:** `MONGO_DB_URI` or combination of `MONGO_USER` + `MONGO_PASS` + `MONGO_DB_URI`
- **Database:** `bowled` (or env var `MONGO_DB`)
- **Collections:** User, Subscription, Payment, Kitchen, MenuOverride, PaymentAudit, SkipNotification, UserActivity
- **ORM:** Mongoose 8
- [server/src/db.ts](../../server/src/db.ts)

### UPI Payments
- **Manual, not automated:** User initiates payment via UPI app, submits proof
- **Config:** `BUSINESS_UPI_ID`, `BUSINESS_NAME`
- **Flow:** Subscription → generates UPI URI → user scans/enters into UPI app → pays → uploads screenshot
- **No Razorpay/gateway integration** (despite razorpay package in node_modules—unused)

---

## Error Handling

### Client-Side
- `ApiError` thrown on non-200 responses
- Includes `status`, `message`, optional `reason` (machine-readable error code)
- Auth context catches 401 and clears token
- UI shows error toasts or validation messages
- [src/lib/api.ts:30-84](../../src/lib/api.ts#L30-L84)

### Server-Side
- Express error middleware catches all thrown/unhandled errors
- `HttpError` class for clean 4xx/5xx responses
- Response shape: `{ error: string, details?: unknown }`
- Rate limiting on auth endpoint to prevent brute-force
- Validation errors caught by Zod schemas → 400 Bad Request
- [server/src/middleware/error.ts](../../server/src/middleware/error.ts)

---

## Testing Architecture

**UNKNOWN** — No test files found in repository. Type checking via TypeScript compiler, validation via Zod schemas, and schema enforcement via Mongoose indexes.

---

## Deployment & Runtime Setup

### Environment Variables Required
```
# MongoDB
mongo_db_uri          (connection string)
MONGO_USER           (optional, instead of embedded creds)
MONGO_PASS           (optional)
MONGO_DB             (default: bowled)

# Auth
GOOGLE_CLIENT_ID     (from OAuth credentials)
JWT_SECRET           (default: bowled-dev-secret-change-me; MUST change in prod)
JWT_EXPIRES_IN       (default: 30d)
ADMIN_EMAILS         (comma-separated)

# CORS
CORS_ORIGIN          (comma-separated; default: http://localhost:5173)

# Cloudinary
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
CLOUDINARY_FOLDER    (default: bowled)

# UPI
BUSINESS_UPI_ID      (e.g., user@bankname)
BUSINESS_NAME        (displayed in UPI prompt)

# Misc
NODE_ENV             (development | production)
PORT                 (default: 4000)
VITE_API_URL         (frontend: production API base)
VITE_GOOGLE_CLIENT_ID (same as GOOGLE_CLIENT_ID)
```

### Development
```bash
npm install && npm --prefix server install
npm run dev:all       # Runs Vite (localhost:5173) + Node server (localhost:4000) concurrently
```

### Production
```bash
npm run build         # Builds frontend (tsc + vite build)
npm --prefix server run build  # Builds backend (tsc)
NODE_EXTRA_CA_CERTS=path/to/cert.pem node server/dist/index.js
```

### Docker
```bash
docker build -t bowled .
docker run -e MONGO_DB_URI=... -e GOOGLE_CLIENT_ID=... -p 4000:4000 bowled
```
[Dockerfile](../../Dockerfile), [docker-compose.yml](../../docker-compose.yml)

---

## Technical Gaps & Known Limits

1. **No automated tests** — Type safety via TypeScript and Zod; no unit/integration tests observed
2. **No API versioning** — All endpoints at `/api/*`; breaking changes would require migration
3. **QR token valid for 60s only** — No recovery if rider loses connection; user must regenerate
4. **Skip notifications are informational only** — No automatic meal reduction; admin must manually adjust
5. **No payment retry logic** — If payment auto-expires, user must resubscribe from scratch
6. **Pause extends subscription but doesn't pause daily meals** — Skips are the only meal-level control
7. **No refund flow** — Cancellation just marks subscription expired; no money back
8. **No role-based access (RBAC)** — Only two roles: user and admin (boolean flag)
9. **Pricing is hardcoded** — Changes require code deploy; no dynamic pricing engine
10. **No concurrency control** — Multiple admins approving same payment will both succeed
11. **No webhooks** — Admin dashboard polls for updates; no real-time push
12. **Meal history capped at 50** — Older scans are dropped
