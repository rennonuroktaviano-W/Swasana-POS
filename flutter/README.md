# Swasana Tim

Aplikasi karyawan Warkop Swasana dengan Flutter untuk Android, iOS, dan web. Pengguna iPhone memakai versi web di `/tim`.

- Absen masuk dan pulang dengan selfie dan lokasi toko
- Jadwal 14 hari ke depan dan riwayat absensi
- Pengajuan cuti, izin, dan sakit
- Slip gaji dan pengumuman dari admin

Karyawan masuk dengan kode dan PIN yang dibuat admin di `/admin/karyawan`.

## Menjalankan

```bash
flutter pub get
flutter run
```

Aplikasi memakai server online. Untuk server lain:

```bash
flutter run --dart-define=API_BASE_URL=https://alamat-api
```

Build iOS membutuhkan macOS dan Xcode.

## Membuat APK

```bash
flutter build apk --release
```

Hasilnya di `build/app/outputs/flutter-apk/app-release.apk`. APK ini masih memakai kunci debug, cukup untuk dibagikan langsung ke karyawan. Untuk Play Store, buat keystore sendiri dan jangan simpan di repository.

## Versi web

Dari folder `web`:

```bash
npm run build:tim
```

Hasilnya masuk ke `web/public/tim` dan tidak di-commit, jadi jalankan perintah ini sebelum deploy. Karyawan membuka `/tim` di Safari, lalu memilih Bagikan > Tambah ke Layar Utama.

Browser tidak bisa mendeteksi aplikasi lokasi palsu seperti di Android.

## Struktur `lib`

- `app`: aplikasi utama dan pemilihan halaman sesuai sesi
- `core`: konfigurasi, tema, dan format tanggal atau uang
- `features`: fitur, satu folder per fitur
- `models`: data dari server
- `shared`: widget yang dipakai ulang
- `services`: API, penyimpanan token, kamera, dan lokasi

State memakai `ChangeNotifier` bawaan Flutter. Font di `assets/fonts` berlisensi SIL Open Font License.

## Pemeriksaan

```bash
flutter analyze
flutter test
```

## Kendala build Android di Windows

Jika Gradle gagal dengan pesan `Unable to establish loopback connection`, arahkan folder socket Java ke folder lain yang sudah ada, lalu ulangi build di terminal yang sama:

```powershell
New-Item -ItemType Directory -Force build/t
$env:JAVA_TOOL_OPTIONS = "-Djdk.net.unixdomain.tmpdir=$($PWD.Path -replace '\\','/')/build/t"
flutter build apk --debug
```
