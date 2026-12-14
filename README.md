# Oxro Food Delivery & Dineout Platform

Full-stack food delivery and restaurant table reservation platform organized into **`frontend/`** and **`backend/`**.

## Project Architecture

```
food_delivery/
├── frontend/                     # React 19 + Vite + Tailwind CSS Web Client
│   ├── src/
│   │   ├── components/           # UI Components (CategoryBar, FoodCategoryPage, Dineout, etc.)
│   │   ├── data/                 # All 30 Categories & Dishes data
│   │   ├── assets/               # Images and icons
│   │   ├── App.jsx               # Application root
│   │   └── main.jsx
│   ├── public/
│   ├── index.html
│   └── package.json
│
├── backend/                      # Node.js + Express REST API Server
│   ├── routes/                   # API Endpoints (categories, restaurants, dineout, orders)
│   ├── data/                     # 30 Categories & Restaurants database
│   ├── server.js                 # Express server entry point
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Quick Start Guide

### 1. Run Frontend Client
```bash
cd frontend
npm install
npm run dev
```
Client runs at: `http://localhost:5173`

### 2. Run Backend API Server
```bash
cd backend
npm install
# Configure backend/.env from backend/.env.example before starting.
npm run dev
```
Server runs at: `http://localhost:5000`

The backend requires Supabase PostgreSQL. Create a Supabase project, set
`SUPABASE_URL` and a server-only `SUPABASE_SECRET_KEY` (or legacy
`SUPABASE_SERVICE_ROLE_KEY`) in
`backend/.env`, then run
`backend/supabase/migrations/20261109000000_app_documents.sql` in the
Supabase Dashboard SQL Editor. Never put the service-role key in the frontend.
In development only, if `public.app_documents` is missing, the backend starts
with temporary in-memory storage; data is lost when the process restarts.
See [backend setup and legacy import instructions](backend/README.md).

## Features

- **30 Complete Food Categories**: Biryani, South Indian, North Indian, Chinese, Burgers, Pizza, Fast Food, Seafood, Arabian, Combos, and more.
- **Dedicated Food Pages**: Complete menu listings, search & filters (Pure Veg, Non-Veg, Budget, Top Rated), and interactive `−` / `+` stepper button.
- **Dineout Table Reservation**: Venue booking with instant confirmation, 50% vouchers, and chef dining menus.
- **RESTful Backend API**:
  - `GET /api/categories` - All 30 food categories and dishes
  - `GET /api/restaurants` - Delivery restaurants and menus
  - `GET /api/dineout` - Dineout clubs & discount deals
  - `POST /api/dineout/book` - Reserve a table
  - `POST /api/orders` - Place and track food delivery orders
- **Supabase persistence**: Users, OTP state, orders/payment status, wallets,
  coupons, saved addresses, dineout bookings, categories, restaurants, dineout
  venues, and locations are stored in Supabase. Code modules supply initial
  seeds only.
