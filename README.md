# HSR Team Works Bekasi — Smart Fitment Catalog & Booking Fitting

Aplikasi web full-stack responsif (HP hingga Laptop/Desktop) untuk **HSR Team Works Bekasi**, terhubung **100% live ke Supabase** (Database & Storage) tanpa mode mock lokal maupun data dummy.

## Environment Variables Wajib

Buat file `.env.local` (untuk lokal) dan atur juga di **Vercel → Settings → Environment Variables**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_ADMIN_PASSWORD=your_admin_password
```

## Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** dan jalankan [supabase/schema.sql](supabase/schema.sql) untuk membuat seluruh tabel (`store_settings`, `car_fitments`, `wheels`, `gallery_items`, `bookings`, `trade_in_settings`) serta storage bucket public **`images`**.
3. (Opsional) Jalankan [supabase/seed.sql](supabase/seed.sql) jika ingin mengisi data awal ke database Supabase.

## Menjalankan Lokal

```bash
npm install
npm run dev
```

- Halaman Pelanggan: `http://localhost:3000`
- Dashboard Admin: `http://localhost:3000/admin`
