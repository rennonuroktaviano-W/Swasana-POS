# Swasana POS Web

Aplikasi web Warkop Swasana dengan Next.js (App Router), TypeScript, Tailwind CSS, dan Motion.

| Alamat | Isi |
| --- | --- |
| `/` | Company profile |
| `/pos` | Kasir, papan pesanan, dan riwayat (masuk dengan PIN) |
| `/pos/meja` | Membuat dan mencetak QR meja |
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
| `DATABASE_PATH` | Lokasi database, bawaan `data/swasana.db` |
| `NEXT_PUBLIC_SITE_URL` | Alamat web untuk metadata, sitemap, dan robots |
| `NEXT_PUBLIC_API_BASE_URL` | Kosongkan jika API berada di server web ini |

## Alur pesanan meja

1. Kasir mencetak QR dari `/pos/meja`. Isi dulu alamat yang bisa dibuka HP pelanggan, misalnya IP Wi-Fi atau domain.
2. Pelanggan scan QR, memilih menu, lalu mengirim pesanan.
3. Pesanan muncul di tab Pesanan pada POS dalam sekitar 3 detik.
4. Kasir menerima, menandai siap, menerima pembayaran, lalu menyelesaikan pesanan. Status di HP pelanggan ikut berubah.

Harga selalu dihitung di server dari `src/lib/menu.ts`. Jumlah meja diatur di `src/lib/site-config.ts`.

## Database dan hosting

Pesanan disimpan di SQLite bawaan Node.js. Jalankan di satu server dengan penyimpanan tetap (komputer toko atau VPS), lalu cadangkan folder `data`. Hosting serverless seperti Vercel tidak cocok karena berkasnya bisa hilang.

## Struktur `src`

- `app`: halaman dan API
- `components`: `site`, `pos`, `meja`, dan `shared`
- `hooks`: React hooks
- `server`: sesi, database, dan aturan pesanan (hanya berjalan di server)
- `services`: pemanggilan API dari browser
- `lib`: data menu dan konfigurasi
- `types`: tipe TypeScript bersama
- `utils`: fungsi bantu dan efek animasi

## Pemeriksaan

```bash
npm run lint
npm run build
```
