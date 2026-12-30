-- ============================================================================
-- IRAA RESTAURANT (HIMAYATNAGAR, HYDERABAD) - PRODUCTION SUPABASE SCHEMA
-- ============================================================================
-- Tables:
--  1. profiles
--  2. food_categories
--  3. menu_items
--  4. carts
--  5. cart_items
--  6. orders
--  7. order_items
--  8. reservations
--  9. addresses
-- 10. coupons
-- 11. restaurant_settings
-- 12. gallery_images
-- Plus helper functions, triggers, RLS policies, and storage buckets.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper: Check if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Helper: Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure columns exist if an empty starter profiles table already existed
alter table public.profiles add column if not exists email text not null default '';
alter table public.profiles add column if not exists full_name text not null default '';
alter table public.profiles add column if not exists phone text not null default '';
alter table public.profiles add column if not exists avatar_url text;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile when a new Supabase Auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. FOOD CATEGORIES
-- ----------------------------------------------------------------------------
create table if not exists public.food_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_food_categories_updated_at
  before update on public.food_categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. MENU ITEMS
-- ----------------------------------------------------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.food_categories(id) on delete restrict,
  name text not null,
  description text default '',
  price numeric(10, 2) not null check (price >= 0),
  dietary_type text not null default 'non_veg' check (dietary_type in ('veg', 'non_veg', 'egg')),
  image_url text default '',
  is_placeholder_image boolean not null default true,
  is_available boolean not null default true,
  is_popular boolean not null default false,
  is_todays_special boolean not null default false,
  spice_level text default 'medium' check (spice_level in ('mild', 'medium', 'spicy')),
  preparation_time_mins integer default 20 check (preparation_time_mins >= 0),
  price_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_items_category on public.menu_items(category_id);
create index if not exists idx_menu_items_available on public.menu_items(is_available);

create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. CARTS
-- ----------------------------------------------------------------------------
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  session_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint carts_owner_check check (user_id is not null or session_token is not null)
);

create unique index if not exists idx_carts_user on public.carts(user_id) where user_id is not null;

create trigger trg_carts_updated_at
  before update on public.carts
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. CART ITEMS
-- ----------------------------------------------------------------------------
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, menu_item_id)
);

create trigger trg_cart_items_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. ADDRESSES
-- ----------------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  address_line_1 text not null,
  address_line_2 text default '',
  landmark text default '',
  city text not null default 'Hyderabad',
  pincode text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_addresses_user on public.addresses(user_id);

create trigger trg_addresses_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. COUPONS
-- ----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text default '',
  discount_type text not null check (discount_type in ('percentage', 'flat')),
  discount_value numeric(10, 2) not null check (discount_value > 0),
  min_order_amount numeric(10, 2) not null default 0,
  max_discount_amount numeric(10, 2),
  is_active boolean not null default true,
  valid_from timestamptz default now(),
  valid_until timestamptz,
  usage_limit integer,
  used_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_coupons_updated_at
  before update on public.coupons
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. ORDERS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text default '',
  order_type text not null default 'delivery' check (order_type in ('delivery', 'takeaway')),
  delivery_address jsonb,
  special_instructions text default '',
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  tax_amount numeric(10, 2) not null default 0 check (tax_amount >= 0),
  delivery_fee numeric(10, 2) not null default 0 check (delivery_fee >= 0),
  discount_amount numeric(10, 2) not null default 0 check (discount_amount >= 0),
  coupon_code text,
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  payment_method text not null check (payment_method in ('cod', 'upi', 'online')),
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'pending_cod', 'pending_verification', 'paid', 'failed', 'refunded')
  ),
  payment_reference text default '',
  status text not null default 'Order Placed' check (
    status in (
      'Order Placed',
      'Restaurant Accepted',
      'Preparing',
      'Ready / Out for Delivery',
      'Delivered',
      'Rejected',
      'Cancelled'
    )
  ),
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. ORDER ITEMS
-- ----------------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  dietary_type text not null default 'non_veg',
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  total_price numeric(10, 2) not null check (total_price >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- ----------------------------------------------------------------------------
-- 10. RESERVATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text default '',
  reservation_date date not null,
  time_slot text not null,
  guest_count integer not null check (guest_count between 1 and 25),
  seating_preference text default 'Indoor Dining',
  special_requests text default '',
  status text not null default 'Pending' check (
    status in ('Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Prevent duplicate active reservations for the same phone + date + time slot
create unique index if not exists idx_reservations_no_duplicate_active
  on public.reservations(customer_phone, reservation_date, time_slot)
  where status in ('Pending', 'Confirmed', 'Seated');

create index if not exists idx_reservations_date_slot on public.reservations(reservation_date, time_slot);

create trigger trg_reservations_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 11. RESTAURANT SETTINGS (Singleton row id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.restaurant_settings (
  id integer primary key default 1 check (id = 1),
  restaurant_name text not null default 'IRAA Restaurant',
  tagline text not null default 'Experience Great Food, Wonderful Moments and Unforgettable Flavours.',
  address text not null default 'Survey 63/A, Plot 5, Srinivasa Colony, Himayatnagar, Hyderabad, Telangana',
  phones jsonb not null default '["+91 81218 34111", "+91 63000 10094"]'::jsonb,
  whatsapp_number text not null default '+918121834111',
  email text not null default 'contact@iraarestaurant.in',
  opening_hours jsonb not null default '{
    "monday": "12:00 PM - 11:30 PM",
    "tuesday": "12:00 PM - 11:30 PM",
    "wednesday": "12:00 PM - 11:30 PM",
    "thursday": "12:00 PM - 11:30 PM",
    "friday": "12:00 PM - 12:30 AM",
    "saturday": "12:00 PM - 12:30 AM",
    "sunday": "12:00 PM - 12:30 AM"
  }'::jsonb,
  cost_for_two integer not null default 1000,
  cuisines jsonb not null default '["North Indian", "South Indian", "Continental", "Mughlai", "Arabian"]'::jsonb,
  logo_url text default '',
  hero_image_url text default '',
  instagram_url text default 'https://www.instagram.com/',
  google_maps_embed_url text default '',
  google_maps_link text default 'https://maps.google.com/?q=IRAA+Restaurant+Himayatnagar+Hyderabad',
  cod_enabled boolean not null default true,
  upi_id text default '',
  upi_merchant_name text default 'IRAA Restaurant',
  upi_qr_image_url text default '',
  tax_percent numeric(5, 2) not null default 5.00,
  delivery_fee numeric(10, 2) not null default 40.00,
  free_delivery_above numeric(10, 2) not null default 599.00,
  reservation_slots jsonb not null default '[
    {"slot": "12:30 PM", "max_tables": 8, "enabled": true},
    {"slot": "01:30 PM", "max_tables": 8, "enabled": true},
    {"slot": "02:30 PM", "max_tables": 8, "enabled": true},
    {"slot": "07:00 PM", "max_tables": 10, "enabled": true},
    {"slot": "08:00 PM", "max_tables": 10, "enabled": true},
    {"slot": "09:00 PM", "max_tables": 10, "enabled": true},
    {"slot": "10:00 PM", "max_tables": 8, "enabled": true},
    {"slot": "11:00 PM", "max_tables": 6, "enabled": true}
  ]'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger trg_restaurant_settings_updated_at
  before update on public.restaurant_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 12. GALLERY IMAGES
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (
    category in ('Exterior', 'Interior', 'Dining Area', 'Food Presentation', 'Special Arrangements')
  ),
  image_url text not null,
  caption text default '',
  is_placeholder boolean not null default true,
  display_order integer not null default 0,
  is_featured boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_gallery_images_updated_at
  before update on public.gallery_images
  for each row execute function public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.food_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reservations enable row level security;
alter table public.restaurant_settings enable row level security;
alter table public.gallery_images enable row level security;

-- PROFILES
create policy "Users view own profile or admin views all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users update own profile without escalating role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

create policy "Admins manage all profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- FOOD CATEGORIES
create policy "Anyone can view active categories"
  on public.food_categories for select
  using (is_active = true or public.is_admin());

create policy "Admins manage food categories"
  on public.food_categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- MENU ITEMS
create policy "Anyone can view menu items"
  on public.menu_items for select
  using (true);

create policy "Admins manage menu items"
  on public.menu_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- CARTS
create policy "Users manage own cart"
  on public.carts for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- CART ITEMS
create policy "Users manage own cart items"
  on public.cart_items for all
  using (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and (c.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and (c.user_id = auth.uid() or public.is_admin())
    )
  );

-- ADDRESSES
create policy "Users manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- COUPONS
create policy "Anyone can view active coupons"
  on public.coupons for select
  using (is_active = true or public.is_admin());

create policy "Admins manage coupons"
  on public.coupons for all
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS
create policy "Users view own orders or admin views all"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Authenticated users or guests can place orders"
  on public.orders for insert
  with check (
    user_id is null or auth.uid() = user_id
  );

create policy "Admins update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- ORDER ITEMS
create policy "Users view own order items or admin views all"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create or replace function public.can_insert_order_item(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orders o
    where o.id = p_order_id
      and (o.user_id is null or o.user_id = auth.uid() or public.is_admin())
  );
$$;

drop policy if exists "Insert order items for accessible orders" on public.order_items;
create policy "Insert order items for accessible orders"
  on public.order_items for insert
  with check (public.can_insert_order_item(order_id));

-- RESERVATIONS
create policy "Users view own reservations or admin views all"
  on public.reservations for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Anyone can create a reservation"
  on public.reservations for insert
  with check (user_id is null or auth.uid() = user_id);

create policy "Users cancel own reservation or admin manages all"
  on public.reservations for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- RESTAURANT SETTINGS
create policy "Anyone can read restaurant settings"
  on public.restaurant_settings for select
  using (true);

create policy "Admins update restaurant settings"
  on public.restaurant_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- GALLERY IMAGES
create policy "Anyone can view gallery images"
  on public.gallery_images for select
  using (true);

create policy "Admins manage gallery images"
  on public.gallery_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- RPC HELPERS FOR SAFE GUEST ORDER TRACKING & SLOT AVAILABILITY
-- ============================================================================

-- Check reservation slot occupancy without exposing other guests' personal info
create or replace function public.get_slot_availability(p_date date)
returns table (time_slot text, booked_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select r.time_slot, count(*) as booked_count
  from public.reservations r
  where r.reservation_date = p_date
    and r.status in ('Pending', 'Confirmed', 'Seated')
  group by r.time_slot;
$$;

-- Look up an order by order_number + phone (allows guest order tracking securely)
create or replace function public.track_order_by_code(p_order_number text, p_phone text)
returns setof public.orders
language sql
stable
security definer
set search_path = public
as $$
  select * from public.orders
  where upper(order_number) = upper(trim(p_order_number))
    and regexp_replace(customer_phone, '\D', '', 'g') like '%' || right(regexp_replace(p_phone, '\D', '', 'g'), 10)
  limit 1;
$$;

-- ============================================================================
-- STORAGE BUCKETS (restaurant-media & menu-images)
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('restaurant-media', 'restaurant-media', true),
  ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

create policy "Public read access on restaurant-media"
  on storage.objects for select
  using (bucket_id in ('restaurant-media', 'menu-images'));

create policy "Admins upload restaurant media"
  on storage.objects for insert
  with check (bucket_id in ('restaurant-media', 'menu-images') and public.is_admin());

create policy "Admins update restaurant media"
  on storage.objects for update
  using (bucket_id in ('restaurant-media', 'menu-images') and public.is_admin());

create policy "Admins delete restaurant media"
  on storage.objects for delete
  using (bucket_id in ('restaurant-media', 'menu-images') and public.is_admin());
