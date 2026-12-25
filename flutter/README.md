# Swasana POS Mobile

Aplikasi mobile Swasana POS dengan Flutter untuk Android dan iOS.

## Menjalankan

```bash
flutter pub get
flutter run
```

Alamat backend diberikan saat aplikasi dijalankan:

```bash
flutter run --dart-define=API_BASE_URL=https://alamat-api
```

Build iOS membutuhkan macOS dan Xcode.

## Struktur `lib`

- `app`: aplikasi utama dan navigasi
- `core`: konfigurasi dan tema
- `features`: fitur, satu folder per fitur
- `shared`: widget yang dipakai ulang
- `services`: komunikasi dengan API

State memakai `ChangeNotifier` bawaan Flutter. Gambar disimpan di `assets/images`.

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
