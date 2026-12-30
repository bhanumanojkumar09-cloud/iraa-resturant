# IRAA Restaurant — Backend (Supabase)

This folder contains the complete PostgreSQL database schema, Row Level Security (RLS) policies, Storage bucket setup, initial seed data, and Supabase Edge Functions for payment verification.

## Setup Steps

1. Create a project on [Supabase](https://supabase.com).
2. Open the **SQL Editor** and execute:
   - [`supabase/schema.sql`](supabase/schema.sql) — creates all 12 tables (`profiles`, `food_categories`, `menu_items`, `carts`, `cart_items`, `orders`, `order_items`, `reservations`, `addresses`, `coupons`, `restaurant_settings`, `gallery_images`), triggers, RLS policies, RPCs (`get_slot_availability`, `track_order_by_code`), and Storage buckets (`restaurant-media`, `menu-images`).
   - [`supabase/seed.sql`](supabase/seed.sql) — inserts the 12 food categories, initial menu items, coupons, gallery previews, and default restaurant settings.
3. Sign up the owner account in the frontend (`/login`), then promote it to admin in SQL Editor:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-owner-email@example.com';
   ```
4. **(Optional) Deploy Razorpay Edge Functions:**
   ```bash
   supabase link --project-ref <your-project-ref>
   supabase secrets set RAZORPAY_KEY_ID=xxx RAZORPAY_KEY_SECRET=xxx
   supabase functions deploy create-razorpay-order
   supabase functions deploy verify-razorpay-payment
   ```
