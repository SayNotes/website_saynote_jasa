# SAYNOTE JOKI — Storefront & Admin Dashboard

Platform pemesanan jasa joki game **100% pengerjaan manual** untuk **Wuthering Waves**, **Genshin Impact**, **Honkai Star Rail**, dan **Arknights: Endfield** dengan alur **Express Checkout** tanpa form UID, pembayaran **QRIS All-Payment (Rp 0 Admin)**, serta pelacakan progres real-time.

## Stack & Arsitektur

- **Frontend & Routing**: Next.js 15 (App Router, Turbopack), React 19, TypeScript 5, Instant Client Navigation (`AppShell` + `InstantNav`)
- **State Management**: Redux Toolkit (`ReduxProvider.tsx`) dengan SSR-safe hydration (`useSyncExternalStore`)
- **UI & Styling**: Tailwind CSS v3.4 (`#09090b` dark minimalist theme) + Phosphor Icons (`@phosphor-icons/react`)
- **Backend & Database**: Supabase (PostgreSQL 17 dengan Row-Level Security ketat, Google OAuth via `@supabase/ssr`, dan Supabase Storage CDN bucket `joki-media`)

## Fitur Utama

1. **Katalog Multi-Game & Multi-Pricing**: Mendukung mode harga tetap (`fixed`), varian/act (`variants`), dan per-satuan material (`per_unit` untuk Ascend Materials & Monster Drops).
2. **Express Checkout (`/cart`)**: Tanpa input UID/Server/Password di website — cukup Nomor WhatsApp (opsional, untuk update 1-klik dari Admin) & Catatan singkat, tervalidasi di server melalui RPC `public.place_joki_order`.
3. **Pelacakan Invoice (`/cek-order` & `/profil`)**: Lacak tahapan pengerjaan (`Bayar` → `Antrian` → `Dikerjakan` → `Selesai`) dan galeri bukti screenshot memakai Kode Invoice (`JOK-XXXXXX`) yang tersimpan otomatis di perangkat & akun Google.
4. **Dashboard Operasional Admin (`/dashboard`)**: Kelola layanan, banner 16:9, kupon diskon member, status ketersediaan per game, upload bukti pengerjaan (auto-kompres WebP/PNG), dan kirim update progres 1-klik ke WhatsApp pembeli.

## Menjalankan Secara Lokal

1. Salin `react-app/.env.example` menjadi `react-app/.env.local` dan isi variabel berikut (gunakan **hanya** Publishable Key, jangan pernah menaruh `service_role` / `sb_secret_` di frontend):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
2. Jalankan server pengembangan dari folder `react-app/`:
   ```bash
   cd react-app
   npm install
   npm run dev
   ```
