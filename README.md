# HSR Team Works Bekasi — Smart Fitment Catalog & Booking Fitting

Aplikasi web full-stack modern & 100% responsif (HP 360px–430px hingga Laptop/Desktop 1024px–1440px+) untuk **HSR Team Works Bekasi**.

## Fitur Utama

### Halaman Pelanggan (`/`)
- **Navbar & Hero Section Dinamis:** Seluruh identitas toko (nama, tagline, alamat, telepon, WA, jam operasional, Google Maps, Instagram) diambil dinamis dari `store_settings`.
- **Smart Fitment Finder:** Pilih mobil & gaya modifikasi (`Daily/Harian`, `Meaty`, `Stance/Ceper`) untuk rekomendasi teknis otomatis (PCD, Ring, Lebar, Offset ET, Ukuran Ban Aman) sekaligus memfilter katalog.
- **Katalog Ready Stock Lokal:** Filter Ring dengan pill horizontal scroll di HP, pencarian nama velg/PCD/warna, badge status real-time, harga Velg Only & Paket + Ban.
- **Galeri Mobil Pelanggan:** Filter tipe mobil dengan foto hasil pemasangan nyata & tag spesifikasi.
- **Kalkulator Tukar Tambah:** Estimasi real-time berdasarkan jenis velg lama, ukuran ring, kondisi velg, dan kondisi ban, yang bisa langsung ditempel ke form booking.
- **Booking Free Fitting & WhatsApp:** Generate kode booking unik (`TWB-XXXX`), simpan ke Supabase / `localStorage`, dan tombol konfirmasi otomatis ke WhatsApp toko terbaru.
- **Mobile Floating Quick Action Bar:** Akses cepat **Cek Kecocokan** & **Chat WA Toko** khusus layar HP (`md:hidden`).

### Dashboard Admin (`/admin`)
- PIN Login Demo: **`1234`**
- **Stats Cards Responsif:** 2 kolom di HP, 4 kolom di Laptop.
- **Tab Antrean Booking:** Card List di HP & Tabel lengkap di Laptop, ubah status (`Menunggu` → `Dikonfirmasi` → `Selesai` / `Batal`), tombol chat WA balik ke pelanggan.
- **Tab Kelola Stok Velg:** Tambah, Edit harga/spesifikasi, Toggle cepat status `Ready Stock` / `Terjual`, Hapus.
- **Tab Galeri Mobil:** Tambah & hapus foto inspirasi pelanggan.
- **Tab Pengaturan Toko (`store_settings`):** Edit nama toko, tagline, WA, telepon, alamat, jam operasional, Google Maps, dan Instagram secara dinamis tanpa edit kode.

---

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka di browser laptop: `http://localhost:3000` (Admin: `http://localhost:3000/admin`, PIN: `1234`).

---

## Cara Test Tampilan di HP lewat Wi-Fi Lokal

Script `npm run dev` sudah dikonfigurasi dengan `-H 0.0.0.0`.
1. Pastikan HP dan laptop terhubung ke Wi-Fi yang sama.
2. Cek IP lokal laptop di Windows PowerShell:
   ```powershell
   ipconfig
   ```
   Cari alamat **IPv4 Address** (contoh: `192.168.1.15`).
3. Buka di browser HP:
   `http://192.168.1.15:3000`
   (Halaman admin: `http://192.168.1.15:3000/admin`)

---

## Cara Menghubungkan ke Supabase

Tanpa `.env.local`, aplikasi otomatis berjalan penuh menggunakan **mock data lokal + `localStorage`**.

Untuk memakai database Supabase sungguhan:
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase, lalu jalankan isi file:
   - `supabase/schema.sql`
   - `supabase/seed.sql`
3. Salin `.env.local.example` menjadi `.env.local`, lalu isi:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. Restart server `npm run dev`. Badge di halaman `/admin` akan berubah menjadi **Supabase Connected**.
