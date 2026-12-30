-- ============================================================
-- HSR Team Works Bekasi — Seed Data
-- Jalankan setelah supabase/schema.sql
-- ============================================================

-- 1. Pengaturan Toko Default
insert into public.store_settings (
  id,
  store_name,
  tagline,
  whatsapp_number,
  display_phone,
  address,
  opening_hours_weekday,
  opening_hours_weekend,
  maps_url,
  instagram_handle
)
values (
  1,
  'HSR Team Works Bekasi',
  'Upgrade Tampilan Mobil Jadi Lebih Ganteng, Pas & Aman di Jalan',
  '6281119949129',
  '0811-1994-9129',
  'Jl. Diponegoro Jl. Perumahan Bulak Kapal Permai No.38, Jatimulya, Kec. Tambun Sel., Bekasi Timur, Jawa Barat 17510',
  'Senin – Sabtu: 09.00 – 18.00 WIB',
  'Minggu: 10.00 – 17.00 WIB',
  'https://www.google.com/maps/search/?api=1&query=HSR+Team+Works+Bekasi+Jl+Diponegoro+Bulak+Kapal+Permai+No+38+Jatimulya',
  '@hsrteamworksbekasi'
)
on conflict (id) do update set
  store_name = excluded.store_name,
  tagline = excluded.tagline,
  whatsapp_number = excluded.whatsapp_number,
  display_phone = excluded.display_phone,
  address = excluded.address,
  opening_hours_weekday = excluded.opening_hours_weekday,
  opening_hours_weekend = excluded.opening_hours_weekend,
  maps_url = excluded.maps_url,
  instagram_handle = excluded.instagram_handle,
  updated_at = now();

-- 2. Data Fitment Mobil (7 mobil populer)
insert into public.car_fitments (id, brand, model, pcd, recommended_rings, recommended_tire, notes)
values
  ('honda-brio', 'Honda', 'Brio', '4x100', '{15,16}', '195/50 R15 | 195/45 R16', 'Aman tanpa rub fender untuk harian. Pilih ET 38–42 agar rata bodi.'),
  ('honda-civic-turbo', 'Honda', 'Civic Turbo', '5x114.3', '{17,18}', '225/45 R17 | 235/40 R18', 'Cocok pakai lebar 8–8.5 dengan ET 35–42 untuk tampilan sporty flush.'),
  ('toyota-innova-reborn', 'Toyota', 'Innova Reborn', '5x114.3', '{17,18,20}', '215/55 R17 | 235/50 R18 | 245/40 R20', 'Gunakan ban load index cukup tinggi agar nyaman dipakai full penumpang.'),
  ('mitsubishi-xpander', 'Mitsubishi', 'Xpander', '5x114.3', '{16,17,18}', '205/55 R16 | 215/50 R17 | 225/45 R18', 'Fitment R18 8JJ ET40 tampil padat dan tetap aman tanpa ubah kaki-kaki.'),
  ('toyota-avanza-veloz', 'Toyota', 'Avanza/Veloz', '4x114.3', '{15,16,17}', '195/60 R15 | 205/50 R16 | 205/45 R17', 'Cek generasi mobil (All New Veloz 2022+ menggunakan PCD 5x100).'),
  ('suzuki-jimny', 'Suzuki', 'Jimny', '5x139.7', '{15,16}', '215/75 R15 AT | 215/70 R16 AT', 'Gaya meaty/off-road sangat pas dengan ET 0 hingga -5 untuk efek kekar.'),
  ('honda-hrv', 'Honda', 'HR-V', '5x114.3', '{17,18}', '215/55 R17 | 225/45 R18', 'Upgrade ke R18 bikin tampilan crossover jauh lebih proporsional & stabil.')
on conflict (id) do update set
  brand = excluded.brand,
  model = excluded.model,
  pcd = excluded.pcd,
  recommended_rings = excluded.recommended_rings,
  recommended_tire = excluded.recommended_tire,
  notes = excluded.notes;

-- 3. Data Katalog Velg HSR (10 model ready & sold)
insert into public.wheels (name, ring, width, pcd, offset_et, color, price_set, price_bundle, image_url, status)
values
  ('HSR Myth01', 18, '8', '5x114.3', 'ET40', 'Satin Black Red Ring', 6900000, 10800000, '', 'ready'),
  ('HSR Boroko', 16, '7', '4x100 / 4x114.3', 'ET40', 'Matte Bronze', 5200000, 8200000, '', 'ready'),
  ('HSR Rai-S1', 17, '7.5', '5x114.3', 'ET42', 'Machined Silver', 5900000, 9400000, '', 'ready'),
  ('HSR Kumamoto', 18, '8.5', '5x114.3', 'ET38', 'Gunmetal Dark Grey', 7300000, 11400000, '', 'ready'),
  ('HSR Bojan', 15, '7', '4x100 / 4x114.3', 'ET35', 'Matte Bronze', 4600000, 7200000, '', 'ready'),
  ('HSR Katsu', 16, '8', '5x139.7', 'ET0', 'Satin Black Off-Road', 6100000, 10100000, '', 'ready'),
  ('HSR Fujimoto', 17, '8', '4x100 / 4x114.3', 'ET38', 'Gunmetal Dark Grey', 5800000, 9200000, '', 'ready'),
  ('HSR Osaka Forge', 20, '8.5', '5x114.3', 'ET42', 'Machined Silver', 9500000, 14800000, '', 'ready'),
  ('HSR Sakamoto', 15, '6.5', '4x100', 'ET40', 'Machined Silver', 4500000, 6950000, '', 'sold'),
  ('HSR Takasaki', 18, '8', '5x114.3', 'ET45', 'Matte Bronze', 7100000, 11200000, '', 'ready');

-- 4. Data Galeri Mobil Pelanggan (4 foto)
insert into public.gallery_items (car_model, wheel_name, specs_label, image_url)
values
  ('Mitsubishi Xpander', 'HSR Myth01 R18', 'Ban 225/45 | Tanpa Ubah Kaki-kaki', '/images/gallery-xpander.jpg'),
  ('Honda Brio', 'HSR Boroko R16', 'Ban 195/45 | Meaty Daily Fitment', '/images/gallery-brio.jpg'),
  ('Toyota Innova Reborn', 'HSR Kumamoto R18', 'Ban 235/50 | Flush Fender & Nyaman', '/images/gallery-innova.jpg'),
  ('Suzuki Jimny', 'HSR Katsu R16', 'Ban 215/70 AT | Gaya Gagah ET0', '/images/gallery-jimny.jpg');

-- 5. Data Contoh Booking
insert into public.bookings (booking_code, customer_name, phone, car_model, wheel_name, visit_date, visit_time, trade_in_estimate, status)
values
  ('TWB-1024', 'Rizky Pratama', '081288994411', 'Mitsubishi Xpander', 'HSR Myth01 R18', current_date, '11:00', 'Estimasi Tukar Tambah: Rp 2.200.000 – Rp 2.900.000', 'Dikonfirmasi'),
  ('TWB-1025', 'Dimas Nugroho', '085711223344', 'Honda Brio', 'HSR Boroko R16', current_date, '14:00', '', 'Menunggu'),
  ('TWB-1026', 'Arif Santoso', '081377665522', 'Toyota Innova Reborn', 'HSR Kumamoto R18', current_date + 1, '10:00', 'Estimasi Tukar Tambah: Rp 3.000.000 – Rp 3.900.000', 'Menunggu')
on conflict (booking_code) do nothing;

-- 6. Data Pengaturan Kalkulator Tukar Tambah Default
insert into public.trade_in_settings (
  id,
  base_prices,
  ring_bonuses,
  wheel_condition_multipliers,
  tire_condition_bonuses,
  range_spread
)
values (
  1,
  '{"oem_steel": 700000, "oem_alloy": 1850000, "aftermarket": 2300000}'::jsonb,
  '{"R14": 0, "R15": 380000, "R16": 760000, "R17": 1140000, "R18": 1520000, "R19": 1900000, "R20": 2280000}'::jsonb,
  '{"mulus": 100, "lecet": 82, "peang": 58}'::jsonb,
  '{"tipis": 50000, "sedang": 350000, "tebal": 750000}'::jsonb,
  12
)
on conflict (id) do update set
  base_prices = excluded.base_prices,
  ring_bonuses = excluded.ring_bonuses,
  wheel_condition_multipliers = excluded.wheel_condition_multipliers,
  tire_condition_bonuses = excluded.tire_condition_bonuses,
  range_spread = excluded.range_spread,
  updated_at = now();
