# DEVELOPMENT ACTIVITY LOG

## 25 Desember 2026

### Project: Swasana POS
**Modul/Halaman:** Starter monorepo (root, `web`, `flutter`)

**Ringkasan:** Menyiapkan monorepo berisi aplikasi web Next.js dan aplikasi mobile Flutter sesuai aturan proyek.

#### Fixed
- [x] Mengatasi build APK yang gagal karena koneksi loopback Java, solusinya dicatat di `flutter/README.md`

#### Add
- [x] Menambahkan aplikasi Next.js dengan TypeScript dan App Router di `web`
- [x] Menambahkan aplikasi Flutter untuk Android dan iOS di `flutter`
- [x] Menambahkan metadata SEO, `robots.txt`, dan `sitemap.xml` di web
- [x] Menambahkan fungsi format rupiah di web
- [x] Menambahkan contoh konfigurasi environment web di `web/.env.example`
- [x] Menambahkan test halaman awal, tema, dan API client di Flutter
- [x] Menambahkan README utama, README setiap aplikasi, dan panduan di `docs`
- [x] Menambahkan ringkasan aturan kerja di `CLAUDE.md`
- [x] Menambahkan `.gitignore` agar file aturan dan kredensial tidak ikut commit

#### UI Update
- [x] Membuat halaman awal web dengan header dan footer yang responsif
- [x] Membuat halaman awal Flutter dengan tema terang dan gelap

#### Logic Update
- [x] Menambahkan navigasi dan pengelolaan state tema di Flutter

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menyiapkan API client web, belum terhubung ke backend
- [x] Menyiapkan API client Flutter, belum terhubung ke backend

**Commit terkait:**
- Menyiapkan struktur monorepo dan dokumentasi utama
- Menambahkan aplikasi web awal dengan Next.js
- Menambahkan aplikasi mobile awal dengan Flutter
