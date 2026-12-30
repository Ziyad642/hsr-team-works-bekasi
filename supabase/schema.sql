-- ============================================================
-- HSR Team Works Bekasi — Smart Fitment Catalog & Booking Schema
-- Jalankan file ini di Supabase SQL Editor
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. store_settings
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null,
  tagline text not null,
  whatsapp_number text not null,
  display_phone text not null,
  address text not null,
  opening_hours_weekday text not null,
  opening_hours_weekend text not null,
  maps_url text not null,
  instagram_handle text not null,
  updated_at timestamptz not null default now()
);

-- 2. car_fitments
create table if not exists public.car_fitments (
  id text primary key,
  brand text not null,
  model text not null,
  pcd text not null,
  recommended_rings integer[] not null default '{}',
  recommended_tire text not null,
  notes text not null default ''
);

-- 3. wheels
create table if not exists public.wheels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  ring integer not null check (ring between 13 and 24),
  width text not null,
  pcd text not null,
  offset_et text not null,
  color text not null,
  price_set bigint not null check (price_set >= 0),
  price_bundle bigint not null check (price_bundle >= 0),
  image_url text not null default '',
  status text not null default 'ready' check (status in ('ready', 'sold')),
  created_at timestamptz not null default now()
);

-- 4. gallery_items
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  car_model text not null,
  wheel_name text not null,
  specs_label text not null,
  image_url text not null,
  created_at timestamptz not null default now()
);

-- 5. bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  customer_name text not null,
  phone text not null,
  car_model text not null,
  wheel_name text not null,
  visit_date date not null,
  visit_time text not null,
  trade_in_estimate text not null default '',
  status text not null default 'Menunggu' check (status in ('Menunggu', 'Dikonfirmasi', 'Selesai', 'Batal')),
  created_at timestamptz not null default now()
);

-- 6. trade_in_settings (single row)
create table if not exists public.trade_in_settings (
  id integer primary key default 1 check (id = 1),
  base_prices jsonb not null default '{"oem_steel": 700000, "oem_alloy": 1850000, "aftermarket": 2300000}'::jsonb,
  ring_bonuses jsonb not null default '{"R14": 0, "R15": 380000, "R16": 760000, "R17": 1140000, "R18": 1520000, "R19": 1900000, "R20": 2280000}'::jsonb,
  wheel_condition_multipliers jsonb not null default '{"mulus": 100, "lecet": 82, "peang": 58}'::jsonb,
  tire_condition_bonuses jsonb not null default '{"tipis": 50000, "sedang": 350000, "tebal": 750000}'::jsonb,
  range_spread numeric not null default 12 check (range_spread >= 0 and range_spread <= 50),
  updated_at timestamptz not null default now()
);

-- Index untuk performa query katalog dan booking
create index if not exists idx_wheels_ring on public.wheels (ring);
create index if not exists idx_wheels_status on public.wheels (status);
create index if not exists idx_bookings_status on public.bookings (status);
create index if not exists idx_bookings_visit_date on public.bookings (visit_date desc);

-- ============================================================
-- Row Level Security (RLS)
-- Catatan: Policy di bawah memudahkan mode demo menggunakan anon key.
-- Untuk produksi, aktifkan Supabase Auth pada /admin dan batasi
-- policy write/update/delete hanya untuk role `authenticated`.
-- ============================================================

alter table public.store_settings enable row level security;
alter table public.car_fitments enable row level security;
alter table public.wheels enable row level security;
alter table public.gallery_items enable row level security;
alter table public.bookings enable row level security;
alter table public.trade_in_settings enable row level security;

-- store_settings
drop policy if exists "Public read store_settings" on public.store_settings;
create policy "Public read store_settings" on public.store_settings for select using (true);
drop policy if exists "Demo write store_settings" on public.store_settings;
create policy "Demo write store_settings" on public.store_settings for all using (true) with check (true);

-- car_fitments
drop policy if exists "Public read car_fitments" on public.car_fitments;
create policy "Public read car_fitments" on public.car_fitments for select using (true);
drop policy if exists "Demo write car_fitments" on public.car_fitments;
create policy "Demo write car_fitments" on public.car_fitments for all using (true) with check (true);

-- wheels
drop policy if exists "Public read wheels" on public.wheels;
create policy "Public read wheels" on public.wheels for select using (true);
drop policy if exists "Demo write wheels" on public.wheels;
create policy "Demo write wheels" on public.wheels for all using (true) with check (true);

-- gallery_items
drop policy if exists "Public read gallery_items" on public.gallery_items;
create policy "Public read gallery_items" on public.gallery_items for select using (true);
drop policy if exists "Demo write gallery_items" on public.gallery_items;
create policy "Demo write gallery_items" on public.gallery_items for all using (true) with check (true);

-- bookings
drop policy if exists "Public read bookings" on public.bookings;
create policy "Public read bookings" on public.bookings for select using (true);
drop policy if exists "Public insert bookings" on public.bookings;
create policy "Public insert bookings" on public.bookings for insert with check (true);
drop policy if exists "Demo update bookings" on public.bookings;
create policy "Demo update bookings" on public.bookings for update using (true) with check (true);
drop policy if exists "Demo delete bookings" on public.bookings;
create policy "Demo delete bookings" on public.bookings for delete using (true);

-- trade_in_settings
drop policy if exists "Public read trade_in_settings" on public.trade_in_settings;
create policy "Public read trade_in_settings" on public.trade_in_settings for select using (true);
drop policy if exists "Demo write trade_in_settings" on public.trade_in_settings;
create policy "Demo write trade_in_settings" on public.trade_in_settings for all using (true) with check (true);

-- ============================================================
-- Supabase Storage Bucket: images (untuk upload foto velg & galeri)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

drop policy if exists "Public read images bucket" on storage.objects;
create policy "Public read images bucket"
  on storage.objects for select
  using (bucket_id = 'images');

drop policy if exists "Demo upload images bucket" on storage.objects;
create policy "Demo upload images bucket"
  on storage.objects for insert
  with check (bucket_id = 'images');

drop policy if exists "Demo update images bucket" on storage.objects;
create policy "Demo update images bucket"
  on storage.objects for update
  using (bucket_id = 'images')
  with check (bucket_id = 'images');

drop policy if exists "Demo delete images bucket" on storage.objects;
create policy "Demo delete images bucket"
  on storage.objects for delete
  using (bucket_id = 'images');
