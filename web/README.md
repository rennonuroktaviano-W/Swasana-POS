# Swasana POS Web

Aplikasi web Warkop Swasana dengan Next.js (App Router), TypeScript, Tailwind CSS, dan Motion.

| Alamat | Isi |
| --- | --- |
| `/` | Company profile |
| `/pos` | Kasir, papan pesanan, dan riwayat (masuk dengan PIN) |
| `/pos/meja` | Membuat dan mencetak QR meja |
| `/admin` | Omzet, keuangan, absensi, jadwal, cuti, gaji, karyawan, dan pengaturan (masuk dengan akun admin) |
| `/tim` | Aplikasi karyawan versi web, dibuat dengan `npm run build:tim` sebelum deploy |
| `/meja/[nomor]?k=...` | Menu pelanggan, dibuka dari QR meja |

## Menjalankan

Butuh Node.js 22.13 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Environment

Salin `.env.example` menjadi `.env.local`.

| Variabel | Fungsi |
| --- | --- |
| `POS_PIN` | PIN kasir, minimal 6 angka. Menggantinya mengakhiri semua sesi |
| `SESSION_SECRET` | Teks acak minimal 32 karakter untuk sesi dan QR meja. Menggantinya membuat QR lama tidak berlaku |
| `DATABASE_URL` | Alamat database Supabase (Transaction pooler) |
| `NEXT_PUBLIC_SITE_URL` | Alamat web untuk metadata, sitemap, dan robots |
| `NEXT_PUBLIC_API_BASE_URL` | Kosongkan jika API berada di server web ini |

## Alur pesanan meja

1. Kasir mencetak QR dari `/pos/meja`. Isi dulu alamat yang bisa dibuka HP pelanggan, misalnya IP Wi-Fi atau domain.
2. Pelanggan scan QR, memilih menu, lalu mengirim pesanan.
3. Pesanan muncul di tab Pesanan pada POS dalam sekitar 3 detik.
4. Kasir menerima, menandai siap, menerima pembayaran, lalu menyelesaikan pesanan. Status di HP pelanggan ikut berubah.

Untuk QRIS, pelanggan wajib melampirkan bukti bayar. Pesanan baru masuk dapur setelah kasir mencocokkan uang masuk dan menyetujui bukti itu. Bukti dihapus setelah 30 hari.

Harga selalu dihitung di server dari `src/lib/menu.ts`. Jumlah meja diatur di `src/lib/site-config.ts`.

## Admin dan HRIS

Buat akun admin pertama, atau ganti password-nya, dari folder `web`:

```bash
node scripts/buat-admin.mjs owner
```

Password diketik langsung di terminal dan hanya hash-nya yang disimpan di database.

1. Isi lokasi toko di Pengaturan. Karyawan belum bisa absen sebelum lokasi diisi.
2. Tambahkan karyawan. Kode dan PIN yang muncul dipakai untuk masuk ke aplikasi Flutter.
3. Susun jadwal, lalu hitung gaji di akhir bulan.

Aturan hitungan:

- Telat dihitung sejak jam mulai shift jika melewati toleransi.
- Gaji harian = upah × hari hadir. Gaji bulanan tetap. Potongan telat = menit telat × potongan per menit.
- Gaji yang ditandai dibayar tidak ikut dihitung ulang. Penandaan ini hanya catatan, tidak mengirim uang.
- Foto absen dihapus setelah 60 hari.

## Laporan keuangan

Laba bersih = penjualan setelah diskon − HPP − gaji − biaya operasional, sebelum pajak.

- HPP diisi per porsi di Keuangan > HPP menu. Perubahan berlaku mulai hari itu, laporan lama tetap.
- Gaji diambil dari hasil hitungan di menu Gaji. Bulan yang tidak penuh dihitung sebagian.
- Biaya lain dicatat di Keuangan > Biaya dan masuk penuh pada tanggalnya.
- PDF dibuat di browser admin. Isinya sama dengan halaman Keuangan ditambah rincian per menu dan per hari.

## Database Supabase

Pesanan dan data karyawan disimpan di Supabase (Postgres). Struktur tabel ada di `supabase/migrations`.

1. Buat proyek Supabase, sebaiknya di region Singapura.
2. Jalankan isi `supabase/migrations` lewat SQL Editor atau Supabase CLI.
3. Buka Connect, salin alamat Transaction pooler (port 6543), lalu isi `DATABASE_URL`.

Row Level Security aktif tanpa policy, jadi data hanya bisa dibuka lewat server web. Jangan menaruh `DATABASE_URL` di variabel `NEXT_PUBLIC_`.

## Deploy ke Vercel

Isi `DATABASE_URL`, `POS_PIN`, dan `SESSION_SECRET` di Environment Variables proyek Vercel, lalu jalankan `vercel deploy --prod` dari folder `web`.

## Struktur `src`

- `app`: halaman dan API
- `components`: `site`, `pos`, `meja`, `admin`, dan `shared`
- `hooks`: React hooks
- `server`: sesi, database, aturan pesanan, dan HRIS (hanya berjalan di server)
- `services`: pemanggilan API dari browser
- `lib`: data menu dan konfigurasi
- `types`: tipe TypeScript bersama
- `utils`: fungsi bantu dan efek animasi

## Pemeriksaan

```bash
npm run lint
npm run build
```
