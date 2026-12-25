# Swasana POS Web

Aplikasi web Swasana POS dengan Next.js (App Router), TypeScript, dan Tailwind CSS.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Environment

Salin `.env.example` menjadi `.env.local`.

| Variabel | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Alamat web untuk metadata, sitemap, dan robots |
| `NEXT_PUBLIC_API_BASE_URL` | Alamat dasar backend, kosong sampai backend tersedia |

## Struktur `src`

- `app`: halaman, layout, dan metadata
- `components`: komponen UI yang dipakai ulang
- `hooks`: React hooks
- `services`: komunikasi dengan API
- `lib`: konfigurasi aplikasi
- `types`: tipe TypeScript bersama
- `utils`: fungsi bantu

## Pemeriksaan

```bash
npm run lint
npm run build
```
