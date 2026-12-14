# Oxro Food Delivery & Dineout - Backend API

RESTful API built with Node.js and Express powering the Oxro food delivery and Dineout table reservation application.

## Features

- **30 Food Categories API** (`/api/categories`): Full culinary directory (Biryani to Combos) with all dishes, pricing, ratings, dietary filters (veg/non-veg), and keyword search.
- **Restaurants API** (`/api/restaurants`): Delivery restaurants with menus, delivery times, locations, and offers.
- **Dineout Venues API** (`/api/dineout`): Dineout club venues, 50% discount vouchers, and instant table reservation endpoint (`/api/dineout/book`).
- **Locations API** (`/api/locations`): Popular delivery locations (Koramangala, Indiranagar, HSR, etc.) with search and city filtering.
- **Orders & Tracking API** (`/api/orders`): Create live delivery orders, calculate bill amounts, and track delivery driver status.

## Getting Started

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```bash
PORT=5000
NODE_ENV=development
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SECRET_KEY=your_server_only_secret_key
SUPABASE_ANON_KEY=your_project_anon_or_publishable_key
EMAIL_USER=your_sender_email@gmail.com
EMAIL_PASS=your_gmail_app_password
OTP_EXPIRES_MINUTES=5
```

In the Supabase Dashboard, create a project, copy its Project URL and the
server-only secret key (or legacy `service_role` key) and anon/publishable key from
**Project Settings → API**, then run both migrations in order in the SQL Editor:
`supabase/migrations/20261109000000_app_documents.sql` and
`supabase/migrations/20261111000000_customer_addresses.sql`. Keep both keys in
`backend/.env`; never put the secret key in frontend code. The backend verifies
Supabase Auth access tokens and uses a user-scoped Supabase client for address
queries, so the `customer_addresses` RLS policies are applied in addition to
server-side ownership filters. Existing Oxro accounts are linked to Supabase Auth
by their verified email when they first use saved addresses.
Start the backend only after these values and the SQL migration are configured;
in development, if Supabase reports that `public.app_documents` is missing, the
backend starts with temporary in-memory storage and logs a warning. That data is
lost when the process restarts. Production still fails startup, and other
Supabase errors are not treated as an in-memory fallback.
The backend seeds initial coupons, categories, restaurants, dineout
venues, and locations into Supabase on first start. Orders, users, OTP sessions,
wallets/top-ups/ledger, coupons, customer addresses, dineout bookings, categories,
restaurants, dineout venues, and locations are persisted there. Code data
modules provide seed values only; route APIs read their initialized Supabase
backed data.

For Gmail SMTP, enable 2-Step Verification and create an App Password. Put that
16-character App Password in `EMAIL_PASS`; do not use your regular Gmail
password. Keep `.env` private and never commit it. The example values do not
send email: OTP delivery is disabled until real credentials are configured.

Email OTPs and one-time verification-token hashes are stored in Supabase; raw
OTP codes are never persisted. Codes expire after five minutes, are separate
for signup and login, and retain the existing 60-second resend cooldown and
five-attempt limit. Passwordless login only creates a session for an existing
account and never creates an account. Gmail may impose sending limits, and
delivery is not guaranteed.

### Test Email OTP
Run the local OTP unit tests with:
```bash
npm run test:auth
```

To test real inbox delivery, start the backend with Supabase and Gmail
credentials configured, then use a mailbox you control on the website to
request, verify, and resend signup/login codes.

### One-time legacy import
The import command is deliberately opt-in, reads JSON files from `backend/data/`,
and never runs at server startup. It imports the available legacy JSON documents
into Supabase:
```bash
node scripts/import-legacy-data.js --confirm
```
The importer merges records by their IDs into the Supabase documents. Use
`--replace` only when intentionally replacing each matching Supabase document.
Keep legacy data files private and remove temporary files after confirming
record counts. The importer logs document names only.

### Storage/concurrency note
The current adapter loads each data domain into a process-local cache and stores
it as one JSONB document. Writes are sent to Supabase before the API response,
but whole-document updates are not transactional: concurrent requests or
multiple backend instances can overwrite one another, and external database
changes are not visible until restart. Keep one backend writer and avoid
concurrent financial mutations during this migration; before scaling or
high-volume financial operations, move wallet/order state to normalized tables
and transactional Postgres RPCs with idempotency constraints.

### 3. Run Server
```bash
# Start in production mode
npm start

# Or with nodemon for live reload
npm run dev
```

The API will be live at `http://localhost:5000`.

## Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & uptime |
| `GET` | `/api/locations` | Get all delivery locations (supports `?search=` and `?city=`) |
| `GET` | `/api/locations/:id` | Get specific location by id |
| `GET` | `/api/categories` | Get all 30 food categories (supports `?search=`) |
| `GET` | `/api/categories/:id` | Get specific category by id |
| `GET` | `/api/categories/:id/items` | Get category dishes (supports `?veg=true&maxPrice=300`) |
| `GET` | `/api/restaurants` | Get all delivery restaurants (supports `?search=`, `?location=`) |
| `GET` | `/api/restaurants/:id` | Get restaurant with menu |
| `GET` | `/api/dineout` | Get all Dineout venues & offers |
| `POST` | `/api/dineout/book` | Reserve a table (instant confirmation) |
| `POST` | `/api/orders` | Place a new food delivery order |
| `GET` | `/api/orders/:orderId` | Live track active order |
| `POST` | `/api/auth/send-otp` | Send a signup verification code |
| `POST` | `/api/auth/verify-otp` | Verify a signup code and issue a one-time registration token |
| `POST` | `/api/auth/send-login-otp` | Send a passwordless login code |
| `POST` | `/api/auth/resend-otp` | Resend an OTP (include `purpose: "signup"` or `"login"`) |
| `POST` | `/api/auth/login` | Sign in with an OTP or existing password |
