# Panduan Pengembangan

- Kode web hanya di `web`, kode mobile hanya di `flutter`.
- Jangan mencampur dependency npm dan Dart.
- Panggilan backend lewat `web/src/services/api-client.ts` dan `flutter/lib/services/api_client.dart`.
- Simpan rahasia di file `.env.local`, jangan di repository.
- Jalankan pemeriksaan di README masing-masing aplikasi sebelum commit.
- Catat setiap task yang selesai di `DEVELOPMENT_ACTIVITY_LOG.md`.
- Pesan commit memakai bahasa Indonesia sederhana tanpa prefix seperti `feat:`.
- File logo untuk cetak dan media sosial ada di `docs/logo`. Warna merahnya `#a30f1a`.
