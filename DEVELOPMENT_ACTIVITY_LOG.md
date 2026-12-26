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

---

### Project: Swasana POS
**Modul/Halaman:** Company profile, POS, dan pesan dari meja (`web`)

**Ringkasan:** Merombak web Warkop Swasana menjadi tiga bagian yang saling tersambung, dengan warna, foto, dan menu yang sama.

#### Fixed
- [x] Struk dapur sekarang memuat nomor meja dan nama pemesan
- [x] Nomor transaksi tidak bisa kembar lagi
- [x] Metode bayar kembali ke Tunai setelah transaksi selesai
- [x] Pembayaran transfer sekarang meminta konfirmasi uang masuk
- [x] Mix Platter sekarang punya pilihan sosis atau nugget

#### Add
- [x] Menambahkan company profile di `/`
- [x] Menambahkan POS dengan PIN di `/pos`
- [x] Menambahkan papan pesanan Baru, Diproses, dan Siap
- [x] Menambahkan riwayat dan omzet per tanggal
- [x] Menambahkan pembuatan dan cetak QR meja di `/pos/meja`
- [x] Menambahkan menu pesan pelanggan di `/meja/[nomor]`
- [x] Menambahkan pelacakan status pesanan di HP pelanggan
- [x] Menambahkan foto menu dan gambar QRIS dari web sebelumnya

#### UI Update
- [x] Menerapkan warna merah-krem dan font web sebelumnya
- [x] Menambahkan animasi hero, pita menu, teks cerita, dan galeri yang mengikuti scroll
- [x] Menambahkan animasi foto terbang ke keranjang, angka berjalan, dan konfeti
- [x] Mendukung pengaturan kurangi gerakan di perangkat

#### Logic Update
- [x] Harga dan total dihitung di server
- [x] Pengiriman ulang tidak membuat pesanan ganda
- [x] Pesanan yang belum dibayar tidak bisa diselesaikan
- [x] Pesanan yang sudah dibayar tidak bisa dibatalkan

#### Backend Update
- [x] Menambahkan API pesanan meja, pesanan POS, dan login kasir
- [x] Membatasi percobaan PIN dan jumlah pesanan menunggu per meja

#### Database Update
- [x] Menambahkan tabel `orders` di SQLite bawaan Node.js

#### Integration Update
- [x] Menghubungkan pesanan dari QR meja ke POS
- [x] Menghubungkan perubahan status di POS ke HP pelanggan

**Commit terkait:**
- Menambahkan data menu, foto, dan API pesanan
- Menambahkan company profile Warkop Swasana
- Menambahkan POS dan QR meja
- Menambahkan menu pesan dari meja untuk pelanggan

---

### Project: Swasana POS
**Modul/Halaman:** Kasir POS (`/pos`)

**Ringkasan:** Merapikan grid menu kasir yang kartunya tidak seragam dan banyak ruang kosong.

#### Fixed
- [x] Kartu tanpa varian tidak lagi memanjang kosong di samping kartu bervarian
- [x] Tombol pengembangan Next.js tidak lagi menutupi menu

#### Add
- [x] Menambahkan popup pilihan varian
- [x] Menambahkan jumlah pesanan di kartu menu

#### UI Update
- [x] Mengubah kartu menu menjadi seragam dengan foto di atas
- [x] Mengelompokkan menu berdasarkan kategori

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Merapikan kartu menu dan pilihan varian di POS

---

### Project: Swasana POS
**Modul/Halaman:** Tampilan sentuh dan responsif POS (`/pos`)

**Ringkasan:** Menyesuaikan POS untuk dipakai dengan jari di HP, tablet, dan iPad.

#### Fixed
- [x] Tombol kecil yang sulit ditekan sekarang minimal 44px
- [x] Header dan layar bayar tidak lagi melebar ke samping di HP dan iPad tegak

#### Add
- [x] Menambahkan layar pembayaran dengan tombol angka
- [x] Menambahkan tombol angka di halaman PIN
- [x] Menambahkan konfirmasi sebelum keluar dari kasir

#### UI Update
- [x] Menghapus tombol Kosongkan
- [x] Memindahkan navigasi ke bawah layar di HP
- [x] Menampilkan menu dan keranjang berdampingan di iPad tegak dan miring
- [x] Menyesuaikan tata letak HP yang dimiringkan

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menyesuaikan POS untuk layar sentuh HP dan tablet

---

## 26 Desember 2026

### Project: Swasana POS
**Modul/Halaman:** Deploy web ke Vercel

**Ringkasan:** Company profile sudah online di https://swasana-pos.vercel.app. Login POS dan pesanan meja belum aktif di sana karena belum ada database online, PIN, dan kunci sesi.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan konfigurasi Vercel dengan server Singapura
- [x] Menambahkan daftar berkas rahasia dan data yang tidak boleh terunggah

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- [x] Alamat web untuk sitemap dan metadata mengikuti alamat Vercel

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menghubungkan aplikasi web ke proyek Vercel `swasana-pos`

**Commit terkait:**
- Menambahkan konfigurasi deploy Vercel

---

### Project: Swasana POS
**Modul/Halaman:** Database pesanan (`web`)

**Ringkasan:** Memindahkan kode penyimpanan pesanan dari SQLite ke Supabase supaya bisa dipakai di Vercel. Sudah diuji di Postgres lokal, belum tersambung ke proyek Supabase.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan driver `postgres`

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- [x] Dua kasir tidak bisa membayar pesanan yang sama bersamaan

#### Backend Update
- [x] Mengubah API pesanan agar memakai Postgres
- [x] Mencatat percobaan PIN salah di database

#### Database Update
- [x] Menambahkan migration tabel `orders` dan `login_failures`
- [x] Menutup akses publik ke kedua tabel dengan Row Level Security

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Mengubah database pesanan ke Supabase

---

### Project: Swasana POS
**Modul/Halaman:** Sambungan Supabase dan Vercel

**Ringkasan:** Menyambungkan web online ke proyek Supabase `swasana-pos` di Singapura. Pesanan meja, status, dan pembayaran sudah diuji sampai terbaca di server online.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan skrip untuk menyambungkan Supabase tanpa menampilkan password

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- [x] Menerapkan migration tabel pesanan ke Supabase

#### Integration Update
- [x] Menyimpan variabel rahasia di Vercel
- [x] Menghubungkan Vercel ke Supabase

**Commit terkait:**
- Menyambungkan web online ke Supabase

---

### Project: Swasana POS
**Modul/Halaman:** Bukti bayar QRIS (`/meja/[nomor]` dan `/pos`)

**Ringkasan:** Pelanggan yang memilih QRIS wajib melampirkan bukti bayar, lalu kasir menyetujui atau menolaknya sebelum pesanan masuk dapur.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan pilihan bayar di kasir atau QRIS saat mengirim pesanan
- [x] Menambahkan langkah simpan QRIS, salin nominal, dan lampirkan bukti
- [x] Menambahkan pemeriksaan bukti di POS dengan alasan penolakan

#### UI Update
- [x] Menampilkan status pembayaran di halaman pelanggan dan kartu pesanan POS

#### Logic Update
- [x] Pesanan QRIS tidak bisa diproses sebelum pembayarannya disetujui
- [x] Bukti yang sedang dicek tidak bisa diganti
- [x] Memberi peringatan jika gambar yang sama pernah dipakai

#### Backend Update
- [x] Menambahkan API kirim, lihat, setujui, dan tolak bukti bayar

#### Database Update
- [x] Menambahkan tabel `payment_proofs` dan kolom status QRIS di `orders`

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan bukti bayar QRIS dan persetujuan kasir

---

### Project: Swasana POS
**Modul/Halaman:** Pesananku (`/meja/[nomor]`)

**Ringkasan:** Pesanan yang selesai atau dibatalkan hilang otomatis dari HP pelanggan setelah 10 menit. Riwayat di POS tetap ada.

#### Fixed
- [x] Pesanan lama tidak lagi menumpuk saat QR meja di-scan ulang

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- [x] Memberi tahu pelanggan bahwa pesanan selesai hilang setelah 10 menit

#### Logic Update
- [x] Membersihkan pesanan lama dari penyimpanan HP secara otomatis

#### Backend Update
- [x] API pelacakan berhenti menampilkan pesanan 10 menit setelah selesai, atau 12 jam setelah dibuat

#### Database Update
- [x] Menambahkan kolom `finished_at` di `orders`

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menghilangkan pesanan selesai dari halaman meja setelah 10 menit

---

### Project: Swasana POS
**Modul/Halaman:** Company Profile (`/`)

**Ringkasan:** Tautan "Masuk kasir" dihapus dari bagian bawah website supaya halaman kasir tidak terlihat pengunjung.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- [x] Menghapus tautan "Masuk kasir" dari footer

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menghapus tautan kasir dari company profile

---

### Project: Swasana POS
**Modul/Halaman:** Admin (`/admin`) dan aplikasi karyawan (Flutter)

**Ringkasan:** Menambahkan sistem HRIS. Karyawan memakai aplikasi Flutter, admin mengontrol omzet dan seluruh data karyawan dari web.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan halaman admin untuk omzet, absensi, jadwal, cuti, gaji, karyawan, dan pengaturan
- [x] Menambahkan aplikasi karyawan untuk absen, jadwal, cuti, dan slip gaji
- [x] Menambahkan skrip pembuatan akun admin

#### UI Update
- [x] Mengganti tampilan awal, ikon, dan nama aplikasi Flutter mengikuti merek Swasana

#### Logic Update
- [x] Absen wajib selfie, berada dalam radius toko, dan menolak lokasi palsu
- [x] Menghitung keterlambatan dan gaji dari jadwal serta absensi

#### Backend Update
- [x] Menambahkan API admin dan API karyawan dengan sesi terpisah dari kasir
- [x] Memisahkan batas percobaan masuk untuk kasir, admin, dan tiap karyawan

#### Database Update
- [x] Menambahkan tabel karyawan, jadwal, absensi, foto absen, cuti, gaji, pengumuman, pengaturan, dan admin

#### Integration Update
- [x] Menghubungkan aplikasi Flutter ke API web

**Commit terkait:**
- Menambahkan HRIS karyawan dan halaman admin

---

### Project: Swasana POS
**Modul/Halaman:** Admin (`/admin`) dan koneksi database

**Ringkasan:** Memperbaiki halaman admin yang terus menampilkan "Memuat data".

#### Fixed
- [x] Query yang ditumpuk di satu koneksi macet di pooler Supabase, sekarang satu koneksi menjalankan satu query

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- [x] Halaman admin yang pernah dibuka langsung menampilkan data terakhir sambil diperbarui

#### Logic Update
- [x] Permintaan data yang tidak dijawab dalam 20 detik menampilkan pesan, tidak menunggu terus

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Memperbaiki data admin yang lama dimuat

---

### Project: Swasana POS
**Modul/Halaman:** Aplikasi karyawan versi web (`/tim`)

**Ringkasan:** Aplikasi karyawan bisa dibuka lewat browser dan dipasang ke layar utama iPhone.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan versi web aplikasi karyawan di `/tim`
- [x] Menambahkan dependency `http` karena koneksi bawaan Dart tidak tersedia di browser

#### UI Update
- [x] Menambahkan petunjuk pemasangan di halaman masuk untuk pengguna iPhone

#### Logic Update
- [x] Di web, foto diambil sebelum lokasi karena Safari hanya membuka kamera setelah tombol disentuh

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Aplikasi web dilayani dari server yang sama dengan API

**Commit terkait:**
- Menambahkan versi web aplikasi karyawan untuk iPhone

---

### Project: Swasana POS
**Modul/Halaman:** Keuangan (`/admin/keuangan`) dan Omzet

**Ringkasan:** Menambahkan laporan laba rugi dengan HPP dan biaya operasional yang bisa diunduh sebagai PDF.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan halaman Keuangan berisi laba rugi, biaya, dan HPP menu
- [x] Menambahkan tombol Export PDF di halaman Omzet dan Keuangan
- [x] Menambahkan dependency `@react-pdf/renderer` untuk membuat PDF di browser

#### UI Update
- [x] Menambahkan pilihan rentang "Bulan lalu"

#### Logic Update
- [x] Menghitung laba kotor, laba bersih, margin, rasio biaya, dan titik impas
- [x] Memberi tahu jika HPP, gaji, atau biaya belum diisi
- [x] Pembanding untuk bulan penuh memakai bulan sebelumnya

#### Backend Update
- [x] Menambahkan API keuangan, HPP, dan biaya untuk admin

#### Database Update
- [x] Menambahkan tabel modal menu dan biaya operasional

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan laporan keuangan dan export PDF

---

### Project: Swasana POS
**Modul/Halaman:** Logo (`docs/logo`)

**Ringkasan:** Menyediakan file logo Swasana untuk cetak dan media sosial.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan logo merah, logo putih, foto profil, dan stempel dalam format SVG dan PNG

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan file logo Swasana
