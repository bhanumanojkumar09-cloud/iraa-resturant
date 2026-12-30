# IRAA Restaurant — Official Website & Online Ordering Platform

Official digital storefront, online food ordering platform, table reservation system, customer portal, and owner admin dashboard for **IRAA Restaurant, Himayatnagar, Hyderabad, Telangana, India**.

## Project Structure

```text
IRAA/
├── frontend/                  # React 19 + Vite + Tailwind CSS + Supabase JS client
│   ├── public/                # Static assets & replaceable restaurant/dish SVG previews
│   ├── src/                   # Components, Pages (10 routes), Context, Seed data
│   ├── .env.example           # Frontend public env vars (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_RAZORPAY_KEY_ID)
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── backend/                   # Supabase PostgreSQL schema, RLS, Storage, & Edge Functions
    ├── supabase/
    │   ├── schema.sql         # 12 tables, RLS policies, RPCs, storage buckets
    │   ├── seed.sql           # Categories, initial menu items, coupons, gallery & settings
    │   └── functions/         # Razorpay order & signature verification Edge Functions
    ├── .env.example           # Server-only secrets (SUPABASE_SERVICE_ROLE_KEY, RAZORPAY_KEY_SECRET)
    └── README.md
```

## Quick Start

### 1. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Or from the repository root:
```bash
npm run dev
```

> **Local Preview Mode:** If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env` are blank, the frontend runs in Local Preview Mode backed by `localStorage`.

### 2. Backend (Supabase)
See [backend/README.md](backend/README.md) for running [backend/supabase/schema.sql](backend/supabase/schema.sql), [backend/supabase/seed.sql](backend/supabase/seed.sql), promoting an admin user, and deploying the Razorpay Edge Functions.
