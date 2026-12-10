# LSL Logistics Network — Production Upgrade Implementation Plan

This roadmap upgrades the existing **LSL Logistics Network (OPC) Pvt. Ltd.** website from a frontend-only prototype into a production-ready full-stack logistics platform powered by **Node.js/Express** and **MongoDB Atlas**, while preserving the existing visual design, page structure, and all working frontend functionality.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All five architectural decisions below have been locked in per your instructions and govern the entire 12-phase roadmap. No source code, packages, or UI have been modified yet.

- **Confirmed Decision 1 — Database:** **MongoDB (MongoDB Atlas)** via the official Node.js `mongodb` / `mongoose` driver on the backend server. PostgreSQL, Cloud SQL, and Supabase will **not** be used (and the unused Supabase edge function will remain untouched or retired during cleanup).
- **Confirmed Decision 2 — Admin Authentication:** **Email & Password login** verified exclusively on the backend server, with `crypto.scrypt` salted password hashing and server-signed Bearer tokens stored strictly in React memory (never in `localStorage` or `sessionStorage`).
- **Confirmed Decision 3 — Initial Admin Credentials:** Configured solely via server-side environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) with empty placeholders in `.env.example`. On first startup, the server atomically seeds/syncs the temporary development admin account in MongoDB (hashed). Zero credentials will exist in frontend code or UI hints.
- **Confirmed Decision 4 — Email Notifications:** **Deferred to a later phase.** During this build, we will implement clean internal notification hooks and a MongoDB `notification_logs` queue/audit collection so an email provider (Resend, SendGrid, or SMTP) can be plugged in later without rewriting business logic.
- **Confirmed Decision 5 — Initial Data Migration:** Existing demo data (**11 service enquiries** and **4 confirmed orders/shipments**) will be migrated into MongoDB via an idempotent seeding script, with every seeded document explicitly flagged `isTestData: true` so test records are clearly identifiable and can be filtered or removed before launch.

> [!NOTE]
> **Environment Secrets Required Before Implementation Goes Live:** To connect to MongoDB Atlas, you will need to configure `MONGODB_URI` (your Atlas connection string), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in the server environment settings (Secrets). The server will also support a clean configuration check so missing secrets produce clear server-side logs without exposing credentials to the browser.

---

## 1. Overview & Core Concept

- **What It Does:** Converts LSL Logistics Network's corporate site and Admin Console into a persistent, multi-device logistics operations platform where customer enquiries (from both Contact/Quote forms and all 11 Service Detail pages) flow into MongoDB, LSL staff securely review and convert enquiries into AWB-tracked orders, and customers track shipments live from any device using their AWB number.
- **Target Audience:**
  - *B2B Shippers & Customers:* Request quotes/services and track shipments via AWB without needing an account.
  - *LSL Operations & Admin Staff:* Log in with individual role-based accounts to triage enquiries, issue orders/AWB numbers, and update real-time shipment milestones.
- **Key Value:** Eliminates data loss on page refresh, unifies all website leads into one searchable Admin inbox, secures the Admin Console behind real server-side authentication, and establishes a scalable MongoDB backend without redesigning the existing site.

---

## 2. Preserved UX & Targeted Quality Fixes

The existing website design, color tokens (`--primary-*`, `--accent-*`, `--background-*`, `--foreground-*`), Manrope/Inter typography, layout, and navigation will remain **unchanged**. Only targeted functional defects discovered during the audit will be fixed alongside backend integration:

- **Zero Redesign:** All 6 public routes (`/`, `/about-us`, `/services`, `/services/:slug`, `/track-order`, `/contact`) and all Admin Panel views retain their exact visual identity and responsive layouts.
- **Targeted Functional Fixes Included:**
  - Remove duplicate origin/destination fields on 6 service request forms (`air-freight-forwarding`, `road-freight`, `custom-clearance`, `warehousing-distribution`, `courier-services`, `door-to-door-logistics`).
  - Enforce required validation on the "Service Required" dropdown in `QuoteForm` and email/required-field validation in `ServiceRequestForm`.
  - Fix the Admin Panel bug where editing Admin Notes on a `Rejected` enquiry overwrote `rejectionReason`.
  - Add status action support for `"Under Review"` in `EnquiryDetail` and full status filtering in `Orders`.
  - Style validation error toasts in red (rather than green) on `OrderDetail`.
  - Replace `window.location.reload()` in Admin login/logout with smooth React AuthContext state transitions.
  - Align the `/track-order` Status Guide labels (`Shipment Confirmed`, `Pickup Completed`) with actual tracking statuses.
  - Clean up the `NotFound` (404) page placeholder text and add a clear "Back to Home" button, plus add automatic scroll-to-top on route change.

---

## 3. Key Architectural Decisions & Trade-Offs

- **Unified Full-Stack Architecture (Express + Vite Middleware on Port 3000)**
  - *Chosen Approach:* Introduce a single Node.js `server.ts` Express entry point that serves all `/api/*` backend routes and mounts `vite.middlewares` in development (and serves the built `dist/` SPA bundle in production) on port 3000.
  - *Why:* Keeps frontend and API on the same origin (eliminating CORS headaches in iframes/previews), keeps `MONGODB_URI` and auth secrets strictly on the server, and satisfies deployment requirements cleanly.
  - *Alternatives Considered:* Direct browser-to-database calls (insecure—exposes DB credentials) or separate microservice servers (unnecessary operational overhead).

- **MongoDB Atlas with Structured Collections & Atomic Counters**
  - *Chosen Approach:* Use MongoDB Atlas via a pooled singleton server connection (`server/db/mongo.ts`) with strict runtime schema validation (`zod`) and a dedicated `counters` collection using `findOneAndUpdate($inc)` for collision-free sequential `ENQ` and `LSL` IDs.
  - *Why:* Prevents duplicate IDs under concurrent submissions and enforces clean data structure inside MongoDB while naturally supporting flexible `details` maps across all 11 logistics services.

- **Server-Verified Email/Password Auth & In-Memory Bearer Sessions**
  - *Chosen Approach:* Hash passwords using Node.js built-in `crypto.scrypt` with random per-user salts and `crypto.timingSafeEqual`. Issue HMAC-SHA256 signed session tokens (with expiry + `jti`) validated by Express middleware on every `/api/admin/*` request, held solely in React memory on the client.
  - *Why:* Eliminates plaintext passwords, eliminates client-side `sessionStorage` bypass vulnerabilities, works reliably inside preview iframes without third-party cookie blocking, and avoids native binary compilation issues.

- **Deferred Email Notification Hook Pattern**
  - *Chosen Approach:* Build a modular `server/services/notifications.ts` dispatcher called after key lifecycle events (enquiry created, order created, status updated) that logs structured pending payloads to MongoDB (`notification_logs`) with `status: "deferred"` until an email provider is enabled.
  - *Why:* Keeps Phase 10 zero-risk right now while guaranteeing future email integration is a drop-in adapter change.

---

## 4. Technical Architecture & MongoDB Data Strategy

### System Architecture Diagram

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Browser (Existing React + Vite SPA)                  │
│  ┌──────────────────────────────┐   ┌────────────────────────────────┐  │
│  │ Public Website               │   │ Admin Panel (/admin/*)         │  │
│  │ • Home + TrackingWidget      │   │ • AuthContext (Memory Bearer)  │  │
│  │ • Services (11) + Forms      │   │ • Dashboard (Live KPIs)        │  │
│  │ • Contact / QuoteForm        │   │ • Unified Enquiries Inbox      │  │
│  │ • /track-order (AWB Lookup)  │   │ • Orders + AWB + Status Update │  │
│  └──────────────┬───────────────┘   └───────────────┬────────────────┘  │
└─────────────────┼───────────────────────────────────┼───────────────────┘
                  │ HTTPS / Same-Origin JSON (/api/*) │
                  ▼                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                Node.js Express Backend (server.ts :3000)                │
│  ┌───────────────────────┐  ┌────────────────────────────────────────┐  │
│  │ Public API Layer      │  │ Protected Admin API Layer              │  │
│  │ • Rate Limiter        │  │ • Bearer Token Auth Middleware         │  │
│  │ • Zod Input Validator │  │ • RBAC Role Guard Middleware           │  │
│  │ • Honeypot Check      │  │ • Audit Trail Logger                   │  │
│  │ • POST /api/enquiries │  │ • /api/admin/auth/*, /dashboard        │  │
│  │ • GET /api/tracking/* │  │ • /api/admin/enquiries/*, /orders/*    │  │
│  └───────────┬───────────┘  └───────────────────┬────────────────────┘  │
│              │        ┌─────────────────────────┴──────────────┐        │
│              ▼        ▼                                        ▼        │
│  ┌────────────────────────────────────┐   ┌──────────────────────────┐  │
│  │ MongoDB Data Access Layer          │   │ Deferred Notification    │  │
│  │ (Pooled Driver + Atomic Counters)  │   │ Hook (Event Logger)      │  │
│  └─────────────────┬──────────────────┘   └────────────┬─────────────┘  │
└────────────────────┼───────────────────────────────────┼────────────────┘
                     ▼                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       MongoDB Atlas Cluster                             │
│  [admin_users]  [enquiries]  [orders]  [shipment_events]                │
│  [counters]     [audit_logs] [notification_logs]                        │
└─────────────────────────────────────────────────────────────────────────┘
```

### Required MongoDB Collections & Indexes

| Collection | Purpose | Key Fields | Critical Indexes |
| :--- | :--- | :--- | :--- |
| **`admin_users`** | Staff accounts & RBAC | `_id`, `email`, `name`, `passwordHash`, `passwordSalt`, `role` (`super_admin` \| `operations_manager` \| `viewer`), `isActive`, `isBootstrapAccount`, `lastLoginAt`, `createdAt`, `updatedAt` | Unique index on `email` (lowercase) |
| **`enquiries`** | Unified store for **both** Contact/Quote and 11 Service forms | `_id`, `enquiryId` (`ENQ2026000001`), `source` (`service_page` \| `contact_quote` \| `home_quote`), `customerName`, `companyName`, `email`, `phone`, `serviceSlug`, `serviceName`, `origin`, `destination`, `cargoType`, `details` (object), `message`, `status` (`New` \| `Under Review` \| `Accepted` \| `Rejected`), `orderId`, `adminNotes`, `rejectionReason`, `isTestData`, `createdAt`, `updatedAt` | Unique on `enquiryId`; indexes on `status`, `source`, `createdAt`, `isTestData` |
| **`orders`** | Confirmed shipments & live tracking summary | `_id`, `orderId` (`LSL2026000001`), `enquiryId` (nullable for manual orders), `awbNumber`, `customerName`, `companyName`, `email`, `phone`, `serviceSlug`, `serviceName`, `status` (10 canonical statuses), `shipmentType`, `shipmentDate`, `origin`, `destination`, `currentLocation`, `estimatedDelivery`, `cargoType`, `weight`, `packageDetails`, `notes`, `isTestData`, `lastUpdatedAt`, `createdAt`, `updatedAt` | Unique on `orderId`; Unique case-insensitive index on `awbNumber`; indexes on `status`, `enquiryId`, `isTestData` |
| **`shipment_events`** | Append-only milestone timeline per shipment | `_id`, `orderId`, `awbNumber`, `label` (status), `note`, `location`, `updatedBy` (admin user id/email), `eventTime`, `isTestData`, `createdAt` | Compound index on `{ orderId: 1, eventTime: 1 }`; index on `awbNumber` |
| **`counters`** | Atomic sequential ID generator | `_id` (`enquiry_2026`, `order_2026`, `awb_seq`), `seq` (number) | Primary `_id` |
| **`audit_logs`** | Security & admin change tracking | `_id`, `actorId`, `actorEmail`, `action`, `resourceType`, `resourceId`, `metadata`, `createdAt` | Index on `{ createdAt: -1 }`, `resourceId` |
| **`notification_logs`** | Deferred email hook queue/audit | `_id`, `eventType`, `recipientEmail`, `referenceId`, `payload`, `status` (`deferred` \| `sent` \| `failed`), `createdAt` | Index on `{ status: 1, createdAt: -1 }` |

---

## 5. In-Memory Demo System → Permanent MongoDB Migration Strategy

The current app relies on synchronous in-memory functions inside `src/lib/logisticsStore.ts`. Migrating directly by deleting `logisticsStore.ts` all at once would break multiple pages simultaneously. Instead, we will use a **zero-downtime Facade + Seed Migration pattern**:

1. **Preserve Shared TypeScript Interfaces:** Keep all domain types (`Shipment`, `ShipmentEvent`, `Enquiry`, `Order`, `DashboardStats`, `ActivityItem`, `TIMELINE_STATUSES`, `ALL_STATUSES`) compatible with existing React components so UI layouts and props stay intact.
2. **Introduce a Typed API Client (`src/lib/apiClient.ts`):** Build an async API wrapper that attaches `Authorization: Bearer <token>` from React AuthContext for admin calls and handles JSON parsing + standardized error messages.
3. **Swap Read/Write Calls Module-by-Module:**
   - First migrate `src/lib/shipments.ts` (`fetchShipmentByAwbNumber` is *already* `async`!) to call `GET /api/tracking/:awb`.
   - Next migrate public submission forms (`ServiceRequestForm.tsx`, `QuoteForm.tsx`) to call `POST /api/enquiries`.
   - Then migrate Admin pages (`Dashboard`, `Enquiries`, `EnquiryDetail`, `Orders`, `OrderDetail`, `CreateOrderModal`) to load via `useEffect` with clean loading/error states backed by `/api/admin/*`.
   - Finally retire the mutable in-memory arrays in `src/lib/logisticsStore.ts`, keeping only shared constants/types and moving the 11 demo enquiries + 4 demo orders into a server-side seed module (`server/db/seedDemoData.ts`).
4. **Idempotent Test Data Migration into MongoDB:**
   - On startup (or via an idempotent server seed helper / Super Admin action), insert the 11 existing demo enquiries (`ENQ20260001`–`ENQ20260011`) and 4 existing demo orders (`LSL202600123`, `LSL202600111`, `LSL202600108`, `LSL202600101` with AWBs `7745123390`, `7745123517`, `7745123683`, `7745123729` and their full event histories) using `upsert` keyed on `enquiryId` / `orderId`.
   - Tag every migrated record with `isTestData: true`.
   - Advance the MongoDB `counters` collection beyond the seeded sequence numbers so new live enquiries/orders never collide with seeded IDs.
   - Surface a clear `"Test Data"` badge in the Admin Panel and provide a Super Admin option to filter or purge `isTestData: true` records when ready for live launch.

---

## 6. Step-by-Step 12-Phase Implementation Roadmap

### Phase 1: Backend Server & MongoDB Atlas Database Integration
- **What Needs to Be Developed:**
  - Full-stack Express server (`server.ts`) mounting Vite dev middleware in development and serving `dist/` in production on port 3000.
  - MongoDB Atlas connection manager (`server/db/mongo.ts`) with connection pooling, lazy connection, clean error sanitization, and startup index creation (`server/db/indexes.ts`).
  - Atomic sequence counter utility (`server/db/counters.ts`) and idempotent demo data seeder (`server/db/seedDemoData.ts`) tagging migrated records with `isTestData: true`.
  - Updated `.env.example` with empty placeholders (`MONGODB_URI=`, `MONGODB_DB_NAME=`, `ADMIN_EMAIL=`, `ADMIN_PASSWORD=`, `SESSION_SECRET=`).
- **Existing Files & Components Affected:** `package.json` (add backend scripts `"dev": "tsx server.ts"`, `"start": "node server.ts"` and install `express`, `mongodb`, `zod`, `tsx`, `@types/express`), `.env.example`, `src/lib/logisticsStore.ts` (seed data extracted to server).
- **Reusable Existing Features:** All existing TypeScript entity structures, status constants (`ALL_STATUSES`, `TIMELINE_STATUSES`), and Vite build config (`outDir: "dist"`).
- **Required Database Collections:** `counters`, `enquiries`, `orders`, `shipment_events`, `admin_users`, `audit_logs`, `notification_logs`.
- **Required APIs:** `GET /api/health` (internal readiness check, returns sanitized `{ ok: true }` without leaking DB internals).
- **Dependencies:** Foundation phase — all subsequent phases depend on Phase 1.
- **What Should Be Tested:** Server boots on port 3000, serves the existing React site identically, connects to MongoDB Atlas using `process.env.MONGODB_URI`, creates unique indexes, and idempotently seeds the 11 demo enquiries + 4 orders without duplicating on restart.

---

### Phase 2: Secure Admin Authentication
- **What Needs to Be Developed:**
  - Password hashing helper (`server/auth/password.ts`) using `crypto.scrypt` with random salts and constant-time comparison.
  - Signed session token utility (`server/auth/session.ts`) using HMAC-SHA256 with `process.env.SESSION_SECRET` (fallback to in-memory `crypto.randomBytes(32)` if unset in dev), token expiry, and server-side revocation support on logout.
  - Bootstrap routine (`server/auth/bootstrapAdmin.ts`) that reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from server `process.env` and ensures the initial temporary `super_admin` user exists in `admin_users` (hashed).
  - Express authentication middleware (`server/middleware/requireAuth.ts`) validating `Authorization: Bearer <token>`.
  - React `AdminAuthContext` (`src/pages/admin/AuthContext.tsx`) storing the session token and logged-in user profile strictly in React memory.
  - Upgrade `Login.tsx` from password-only to **Email + Password**, removing the exposed demo password hint and `window.location.reload()`.
- **Existing Files & Components Affected:** `src/pages/admin/auth.ts` (replaced/refactored to API calls, removing hardcoded password & `sessionStorage`), `src/pages/admin/Login.tsx`, `src/pages/admin/AdminLayout.tsx`.
- **Reusable Existing Features:** Existing login card layout, show/hide password toggle, error alert styling, and "Back to website" link.
- **Required Database Collections:** `admin_users`, `audit_logs`.
- **Required APIs:**
  - `POST /api/admin/auth/login` (email + password → validates hash → returns Bearer token + user profile/role).
  - `GET /api/admin/auth/me` (verifies Bearer token → returns current user).
  - `POST /api/admin/auth/logout` (invalidates current session token).
- **Dependencies:** Depends on Phase 1 (`admin_users` collection & Express server).
- **What Should Be Tested:** Valid env-configured admin email/password signs in; wrong credentials return generic `401` error; no password appears anywhere in browser bundles or network responses; unauthenticated calls to `/api/admin/*` return `401`; logout immediately revokes access without full-page reload.

---

### Phase 3: Admin Dashboard & Role-Based Access Control (RBAC)
- **What Needs to Be Developed:**
  - Role definitions & Express permission middleware (`server/middleware/requireRole.ts`):
    - `super_admin`: Full access including staff account management and test-data cleanup.
    - `operations_manager`: Manage enquiries, accept/reject, create orders, assign AWBs, update shipment statuses.
    - `viewer`: Read-only access to Dashboard, Enquiries, and Orders.
  - Admin Dashboard aggregation endpoint combining live MongoDB counts (across both service & contact enquiries, plus all order statuses) and recent activity feed.
  - Staff Management panel/modal inside Admin (`super_admin` only) to create/deactivate staff accounts, assign roles, or reset passwords securely.
  - Update `AdminLayout.tsx` to display the logged-in admin's name/role badge and conditionally show role-permitted actions.
- **Existing Files & Components Affected:** `src/pages/admin/AdminLayout.tsx`, `src/pages/admin/Dashboard.tsx`, `src/router/config.tsx` (optional `/admin/users` route for `super_admin`).
- **Reusable Existing Features:** All 9 KPI stat cards, Recent Activity list UI, Quick Actions card, Workflow card, and sidebar navigation shell.
- **Required Database Collections:** `admin_users`, `enquiries`, `orders`, `audit_logs`.
- **Required APIs:**
  - `GET /api/admin/dashboard` (aggregated KPI counts + latest activity).
  - `GET /api/admin/users`, `POST /api/admin/users`, `PATCH /api/admin/users/:id` (`super_admin` only).
- **Dependencies:** Depends on Phase 2 (authenticated user context & role claims).
- **What Should Be Tested:** Dashboard metrics update accurately from MongoDB; `viewer` accounts cannot mutate enquiries/orders (API enforces `403 Forbidden`, UI hides edit controls); `operations_manager` cannot access staff management; `super_admin` can add/disable a staff account and sign in with it.

---

### Phase 4: Unified Enquiry Management for All Website Forms
- **What Needs to Be Developed:**
  - Unified `enquiries` backend service supporting enquiries from **all three sources**: Service Detail pages (`service_page`), Contact Page (`contact_quote`), and Home Page (`home_quote`).
  - Admin Enquiries API with server-side status filtering, source filtering (All / Service Enquiries / Contact Quotes), test-data filtering, and keyword search.
  - Update `Enquiries.tsx` to show source badges (e.g., *Service Request* vs *Quote Enquiry*), `Test Data` tags, and loading/error states.
  - Update `EnquiryDetail.tsx`:
    - Add a **"Mark Under Review"** action button (currently missing).
    - Fix the bug where saving `Admin Notes` on a `Rejected` enquiry overwrote `rejectionReason` (separate endpoints/fields for `adminNotes` vs `status`/`rejectionReason`).
- **Existing Files & Components Affected:** `src/pages/admin/Enquiries.tsx`, `src/pages/admin/EnquiryDetail.tsx`, `src/pages/admin/StatusBadge.tsx`.
- **Reusable Existing Features:** Filter pill bar, search input, responsive enquiries table, rejection reason modal, workflow progress tracker, and enquiry detail grid.
- **Required Database Collections:** `enquiries`, `counters`, `audit_logs`.
- **Required APIs:**
  - `GET /api/admin/enquiries?status=&source=&q=&includeTest=`
  - `GET /api/admin/enquiries/:enquiryId`
  - `PATCH /api/admin/enquiries/:enquiryId/status` (transitions to `Under Review`, `Accepted`, or `Rejected` with reason)
  - `PATCH /api/admin/enquiries/:enquiryId/notes` (updates `adminNotes` independently)
- **Dependencies:** Depends on Phases 1–3.
- **What Should Be Tested:** Both Quote enquiries and Service enquiries appear in one unified table; filtering by status/source and searching work; marking `Under Review`, `Accepted`, `Rejected`, and saving `Admin Notes` persist across page refreshes without overwriting rejection reasons.

---

### Phase 5: Order Creation & Management
- **What Needs to Be Developed:**
  - Backend Order creation service converting an `Accepted` enquiry into a persistent MongoDB `orders` document + initial `"Order Received"` record in `shipment_events` + linking `orderId` back onto the source enquiry (preventing duplicate order creation for the same enquiry).
  - Support for **manual/direct order creation** in the Admin Panel (for phone/email bookings that didn't start via web form) and editing order metadata (origin, destination, weight, package details, cargo type).
  - Update `Orders.tsx` to load from MongoDB with complete status filter coverage (all 10 statuses or grouped Active/In Transit/Delivered/Delayed/Cancelled) and `Test Data` indicators.
  - Update `CreateOrderModal.tsx` and `OrderDetail.tsx` to call the live Order APIs with loading/error handling.
- **Existing Files & Components Affected:** `src/pages/admin/CreateOrderModal.tsx`, `src/pages/admin/Orders.tsx`, `src/pages/admin/OrderDetail.tsx`.
- **Reusable Existing Features:** `CreateOrderModal` pre-filled enquiry summary UI, Orders table layout, service dropdown filter, search bar, and Order Detail 2-column layout.
- **Required Database Collections:** `orders`, `enquiries`, `shipment_events`, `counters`, `audit_logs`.
- **Required APIs:**
  - `GET /api/admin/orders?status=&service=&q=`
  - `GET /api/admin/orders/:orderId`
  - `POST /api/admin/orders` (create from accepted `enquiryId` or direct manual booking)
  - `PATCH /api/admin/orders/:orderId` (update order fields/status)
- **Dependencies:** Depends on Phases 1–4 and coordinates closely with Phase 6 (AWB validation).
- **What Should Be Tested:** Accepting an enquiry and creating an order persists both the new `LSL...` order and updates the enquiry with its linked `orderId`; attempting to create a second order for the same enquiry is rejected cleanly; reloading the page retains the newly created order.

---

### Phase 6: AWB Number Generation & Management
- **What Needs to Be Developed:**
  - Server-side AWB generator (`server/services/awb.ts`) producing clean, collision-free AWB numbers (e.g., `77` + deterministic/atomic sequence) plus a **"Generate AWB"** button in `CreateOrderModal` while still allowing admins to enter an airline/carrier-issued custom AWB number.
  - MongoDB unique case-insensitive index on `orders.awbNumber` so duplicate AWBs are impossible even under simultaneous requests.
  - Dedicated AWB availability check endpoint and AWB reassignment safeguard (when an admin edits an order's AWB number, existing `shipment_events` stay linked via `orderId` and sync their `awbNumber`).
- **Existing Files & Components Affected:** `src/pages/admin/CreateOrderModal.tsx`, `src/pages/admin/OrderDetail.tsx`.
- **Reusable Existing Features:** Existing AWB input fields, hint text, and duplicate-AWB error messaging flow.
- **Required Database Collections:** `orders` (unique index on `awbNumber`), `counters`, `shipment_events`.
- **Required APIs:**
  - `POST /api/admin/awb/generate` (returns next guaranteed-unique AWB candidate)
  - `GET /api/admin/awb/check?awb=...&excludeOrderId=...` (real-time uniqueness validation)
- **Dependencies:** Integrated directly with Phase 5 (Order Creation/Update) and Phase 7 (Public Tracking lookup).
- **What Should Be Tested:** Auto-generating an AWB produces a unique value; entering an already-used AWB (even in different letter casing) returns a `409 Conflict` validation error; updating an order's AWB makes the new AWB immediately trackable and stops the old AWB from resolving.

---

### Phase 7: Live Shipment Tracking
- **What Needs to Be Developed:**
  - Public tracking API endpoint querying MongoDB `orders` + `shipment_events` by normalized AWB number (case-insensitive, trimmed).
  - Strict **public response projection** returning ONLY customer-safe tracking fields (`awbNumber`, `status`, `shipmentType`, `shipmentDate`, `origin`, `destination`, `currentLocation`, `estimatedDelivery`, `lastUpdated`, `history`)—explicitly excluding customer PII (email/phone), internal notes, and optionally hiding the internal `Order ID` from the public header.
  - Update `src/lib/shipments.ts` so `fetchShipmentByAwbNumber()` calls `GET /api/tracking/:awb` instead of reading in-memory arrays.
  - Update `/track-order` Status Guide labels (`Confirmed` → `Shipment Confirmed`, `Picked Up` → `Pickup Completed`) so guide text matches live statuses 1:1.
  - Keep sample AWB helper working seamlessly with seeded test AWB (`7745123390`) while test data exists, and hide the sample shortcut cleanly if test data is purged.
- **Existing Files & Components Affected:** `src/lib/shipments.ts`, `src/components/feature/TrackingWidget.tsx`, `src/components/feature/TrackingResult.tsx`, `src/pages/track/page.tsx`.
- **Reusable Existing Features:** Entire `TrackingWidget` card (used on both Home and `/track-order`), 8-stage visual timeline, Delayed/Cancelled alert banners, shipment details grid, and event history feed.
- **Required Database Collections:** `orders`, `shipment_events`.
- **Required APIs:**
  - `GET /api/tracking/:awb` (public, rate-limited, no login required; returns `404` with clean message when not found).
- **Dependencies:** Depends on Phases 1, 5, and 6.
- **What Should Be Tested:** Valid AWB returns live MongoDB data on both Home Page and `/track-order` across separate browsers/incognito windows; invalid AWB or Order ID returns a clean "No shipment found" message; zero private customer/admin fields appear in the JSON network response.

---

### Phase 8: Tracking History & Status Updates
- **What Needs to Be Developed:**
  - Transactional/ordered update logic in `PATCH /api/admin/orders/:orderId` so any status change—or optional location/milestone update—appends an immutable timestamped entry to `shipment_events` (recording `label`, `location`, `note`, `eventTime`, and `updatedBy`) and refreshes `orders.lastUpdatedAt`.
  - Allow admins to optionally add a milestone note even when keeping the same status (e.g., transit checkpoint update).
  - Fix toast styling in `OrderDetail.tsx` so validation/API errors render with red error styling while successful updates render with green/accent styling.
  - Ensure timeline progress handles `Delayed` and `Cancelled` accurately without losing the last completed normal milestone in `TrackingResult.tsx` and `OrderDetail.tsx`.
- **Existing Files & Components Affected:** `src/pages/admin/OrderDetail.tsx`, `src/components/feature/TrackingResult.tsx`.
- **Reusable Existing Features:** Existing Update Shipment form, 10-status dropdown, visual timeline, and reverse-chronological event history list.
- **Required Database Collections:** `orders`, `shipment_events`, `audit_logs`.
- **Required APIs:**
  - `PATCH /api/admin/orders/:orderId` (updates status/location/ETA/notes + appends event)
  - `POST /api/admin/orders/:orderId/events` (optional explicit milestone checkpoint entry)
- **Dependencies:** Depends on Phases 5, 6, and 7.
- **What Should Be Tested:** Updating an order status in Admin appends a new event with IST timestamp and location; refreshing Admin keeps the full event history; tracking that AWB in a separate browser window immediately displays the new status and event.

---

### Phase 9: Contact Form & Service Enquiry Integration
- **What Needs to Be Developed:**
  - Public enquiry submission API (`POST /api/enquiries`) accepting both Contact/Quote submissions and Service-specific submissions, validating with Zod, enforcing honeypot anti-spam, generating a unique `ENQ{YEAR}{6-digit}` ID via atomic counter, and saving directly to MongoDB `enquiries`.
  - **Replace the hardcoded external `readdy.ai` URL in `QuoteForm.tsx`** with `POST /api/enquiries` (`source: "contact_quote"` or `"home_quote"`), and enforce validation on the required `service` dropdown.
  - Update `ServiceRequestForm.tsx` to submit to `POST /api/enquiries` (`source: "service_page"`), add proper email format validation, required validation for service-specific dropdowns, and `id` attributes linking labels to inputs.
  - Fix duplicate fields in `src/mocks/serviceRequests.ts` for the 6 affected services (`air-freight-forwarding`, `road-freight`, `custom-clearance`, `warehousing-distribution`, `courier-services`, `door-to-door-logistics`) so each form asks for origin/destination once.
- **Existing Files & Components Affected:** `src/components/feature/QuoteForm.tsx`, `src/pages/services/components/ServiceRequestForm.tsx`, `src/mocks/serviceRequests.ts`, `src/pages/home/components/QuoteSection.tsx`, `src/pages/contact/page.tsx`.
- **Reusable Existing Features:** Form layouts, success confirmation screens (including returning the generated `Enquiry ID`), service catalog definitions (`src/mocks/services.ts`), and honeypot CSS class (`.lsl-hp-field`).
- **Required Database Collections:** `enquiries`, `counters`, `notification_logs`.
- **Required APIs:**
  - `POST /api/enquiries` (public, rate-limited, Zod-validated, returns `{ enquiryId }`).
- **Dependencies:** Depends on Phases 1 and 4 (Unified Enquiry Management).
- **What Should Be Tested:** Submitting the Home Page quote form, Contact Page quote form, and multiple Service Detail forms all return generated `ENQ...` IDs, persist in MongoDB, and immediately appear in the Admin Panel's Service Enquiries inbox across browsers; honeypot-filled bot requests are silently blocked; duplicate fields no longer appear on service pages.

---

### Phase 10: Email Notifications (Deferred Architecture Hook)
- **What Needs to Be Developed:**
  - Lightweight notification dispatcher (`server/services/notifications.ts`) invoked asynchronously on three lifecycle triggers:
    1. `ENQUIRY_RECEIVED` (customer confirmation + internal LSL ops alert)
    2. `ORDER_CREATED_AWB_ISSUED` (customer AWB number notification)
    3. `SHIPMENT_STATUS_UPDATED` (milestone / delivery alert)
  - Because automated emails are **deferred**, the dispatcher does **not** make outbound SMTP/API calls yet; instead, it records structured event entries in MongoDB `notification_logs` with `status: "deferred"`, ready to connect to Resend/SendGrid/SMTP in a future phase by swapping one adapter function.
- **Existing Files & Components Affected:** Backend service hooks only (`server/services/notifications.ts`); zero changes required to public UI.
- **Reusable Existing Features:** Enquiry/Order/Tracking payloads already contain customer email, Enquiry ID, AWB number, and status notes.
- **Required Database Collections:** `notification_logs`.
- **Required APIs:** None required for public users; optional `GET /api/admin/notifications` (read-only deferred queue inspection for `super_admin`).
- **Dependencies:** Triggered from Phases 5, 8, and 9.
- **What Should Be Tested:** Submitting an enquiry, creating an order, or updating shipment status records a clean `deferred` entry in `notification_logs` without blocking or slowing down API responses.

---

### Phase 11: Security, Data Protection & Code Hygiene
- **What Needs to Be Developed:**
  - **Input Sanitization & NoSQL Injection Defense:** Strict Zod schemas on every request body/query/param + recursive sanitization rejecting MongoDB operator keys (`$` and `.`).
  - **Rate Limiting:** In-memory sliding-window rate limits on `POST /api/admin/auth/login` (brute-force protection), `POST /api/enquiries` (spam protection), and `GET /api/tracking/:awb` (enumeration protection).
  - **Secret & Header Hardening:** Verify zero secrets in `VITE_*` or frontend files; configure safe HTTP security headers without breaking iframe embedding (`X-Content-Type-Options: nosniff`, `Referrer-Policy`); restrict CORS/Origin checks on admin routes.
  - **Admin Portal Hygiene:** Remove the public `"Admin Panel"` link from `Footer.tsx` (staff access `/admin` directly by URL) or make it intentionally hidden from public visitors.
  - **Cleanup & Polish:**
    - Remove empty `<meta name="csrf-token" content="" />` placeholder from `index.html`.
    - Clean up `src/pages/NotFound.tsx` placeholder generator text and add a Home navigation button.
    - Add a `ScrollToTop` route listener and a global React Error Boundary so runtime errors fail gracefully.
    - Add clean Privacy Policy & Terms routes (or clearly note them) and remove unused third-party SDK clutter if approved.
    - Apply `usePageMeta` consistently on `Home` page as well.
- **Existing Files & Components Affected:** `server/middleware/*`, `src/components/feature/Footer.tsx`, `src/pages/NotFound.tsx`, `src/App.tsx`, `src/pages/home/page.tsx`, `index.html`.
- **Reusable Existing Features:** Existing `usePageMeta` hook, honeypot CSS, and Tailwind styling tokens.
- **Required Database Collections:** `audit_logs`.
- **Required APIs:** Applies globally across all `/api/*` endpoints.
- **Dependencies:** Runs after Phases 1–10 are wired so all endpoints are audited together.
- **What Should Be Tested:** Attempt NoSQL payload injection (e.g. `{"email": {"$ne": ""}}`) against login and tracking → rejected with `400`; rapid failed logins trigger `429 Too Many Requests`; unauthenticated admin API calls fail with `401`; frontend bundle grep confirms zero credentials, zero `readdy.ai/api/form` references, and zero `sessionStorage` auth bypasses.

---

### Phase 12: Final Testing, Verification & Production Deployment
- **What Needs to Be Developed:**
  - End-to-end verification across the entire customer and admin lifecycle against live MongoDB Atlas.
  - Production build & server verification (`npm run type-check`, `npm run lint`, `npm run build`, serving `dist/` via `server.ts`).
  - Deployment checklist covering MongoDB Atlas Network Access (IP allowlist), required server Secrets (`MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`), and post-launch procedure for clearing `isTestData: true` records.
- **Existing Files & Components Affected:** `package.json`, `server.ts`, `vite.config.ts` (verify production asset serving + SPA fallback routing for `/admin/*`, `/services/*`, `/track-order`).
- **Reusable Existing Features:** Existing Vite production build pipeline (`dist/`) and Tailwind bundle.
- **Required Database Collections:** All 7 collections verified with indexes active.
- **Required APIs:** Full verification of all public and admin routes plus SPA history fallback (refreshing `/services/ocean-freight-forwarding` or `/admin/orders` directly in browser loads properly without 404).
- **Dependencies:** Final gate after Phases 1–11.
- **What Should Be Tested:**
  1. Customer submits Quote Form (Home & Contact) + Service Request Form → persists in MongoDB → appears in Admin.
  2. Admin logs in with env-configured email/password → marks Under Review → Accepts → Creates Order with generated/custom AWB → updates status across milestones.
  3. Customer in a fresh/incognito browser tracks the AWB → sees live status, timeline, and event history with zero private data exposed.
  4. Full page refresh at every step preserves all data.
  5. Test data (`isTestData: true`) is clearly badged and separable from real submissions.

---

## 7. Safest Implementation Sequence & Risk Mitigation

### Recommended Execution Order
Execute strictly in **4 safe milestones** so the website remains functional and compilable at every checkpoint:

1. **Milestone A — Server, MongoDB & Auth Foundation (Phases 1 → 2 → 3):** Build `server.ts`, connect MongoDB Atlas, seed tagged test data, implement secure email/password auth + RBAC + live Dashboard. *(Public site continues working uninterrupted throughout.)*
2. **Milestone B — End-to-End Enquiry & Order Pipeline (Phases 4 → 9 → 5 → 6):** Connect Contact/Quote + all 11 Service forms to MongoDB (`POST /api/enquiries`), wire unified Admin Enquiries, then wire Order Creation + unique AWB generation.
3. **Milestone C — Live Customer Tracking & Deferred Hooks (Phases 7 → 8 → 10):** Switch public AWB tracking to live MongoDB reads, wire Admin status/event history updates, and attach deferred notification logging hooks.
4. **Milestone D — Hardening, Fixes & Production Verification (Phases 11 → 12):** Security audit, rate limiting, UI bug fixes (duplicate form fields, 404 page, error toasts), build/lint verification, and deployment readiness.

### Key Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **MongoDB Atlas Credentials / Network Access Missing During Dev** | Server cannot reach Atlas cluster if `MONGODB_URI` is unset or IP access is blocked. | Validate env vars clearly on demand, return clean HTTP `503` JSON with actionable server logs (never crash the Vite frontend), and document Atlas IP allowlist setup. |
| **Breaking Existing UI While Switching Sync → Async Data** | Existing Admin components call `getEnquiries()` / `getOrders()` synchronously during render. | Migrate page-by-page using a shared async API client with clean loading skeletons and retry banners while keeping all existing Tailwind markup intact. |
| **Duplicate AWB or Sequential ID Collisions** | Two concurrent enquiries or orders could generate identical IDs. | Use MongoDB atomic `findOneAndUpdate($inc)` counters + database-level unique indexes on `enquiryId`, `orderId`, and `awbNumber`. |
| **Test Data Mixing with Real Customer Orders** | Demo records could confuse operations staff after launch. | Stamp all 15 migrated seed records with `isTestData: true`, badge them visually in Admin, and provide a `super_admin` filter/purge control. |
| **External Hotlinked Images (`readdy.ai` / `helloreaddy.io`)** | Third-party image/logo URLs could expire later (unrelated to DB migration). | Keep existing image URLs untouched during backend migration so zero visual changes occur, and flag local asset hosting as an optional follow-up task. |
