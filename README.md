# Swasana POS

Sistem Warkop Swasana dalam satu repository (monorepo): kasir, admin, dan aplikasi karyawan.

## Struktur

```text
Swasana-POS/
├── web/       Company profile, POS, pesan dari meja, dan admin (Next.js)
├── flutter/   Aplikasi karyawan (Flutter, Dart)
└── docs/      Dokumentasi
```

Dependency setiap aplikasi dikelola terpisah dan masing-masing bisa dijalankan sendiri.

## Kebutuhan instalasi

- Node.js 22.13 atau lebih baru dan npm (dicoba dengan Node.js 26)
- Flutter 3.47 atau lebih baru dengan Dart 3.13.7
- Android SDK untuk Android, macOS dan Xcode untuk iOS

## Menjalankan web

Salin `web/.env.example` menjadi `web/.env.local`, lalu isi `POS_PIN`, `SESSION_SECRET`, dan `DATABASE_URL`.

```bash
cd web
npm install
npm run dev
```

## Menjalankan mobile

```bash
cd flutter
flutter pub get
flutter run
```

Konfigurasi environment dan struktur kode dijelaskan di [README web](web/README.md) dan [README mobile](flutter/README.md). Panduan pengembangan ada di [docs](docs/README.md).

API dan database (Supabase) berada di aplikasi web. Aplikasi karyawan memakai API yang sama lewat `/api/karyawan`.
