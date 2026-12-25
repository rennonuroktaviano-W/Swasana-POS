# Swasana POS

Monorepo: `web` (Next.js) dan `flutter` (Flutter).

Aturan lengkap ada di folder lokal `Aturan AGENT/` (tidak di-commit). Baca file yang sesuai sebelum bekerja:

- `Aturan Github.txt`: sebelum commit dan push
- `development_activity_checklist.txt`: setelah setiap task selesai
- `monorepo_project_structure_rules.txt`: sebelum mengubah struktur atau menambah dependency
- `Prompt Explore AI.txt`: eksplorasi proyek tanpa mengubah apa pun

Ringkasan:

- Satu commit untuk setiap task yang selesai, pesan bahasa Indonesia tanpa prefix (`feat:`, `fix:`, dan sejenisnya).
- Push ke branch aktif setelah commit. Jangan force push atau mengubah riwayat dan identitas Git.
- Jangan commit isi `Aturan AGENT/`, `.env`, atau kredensial.
- Setelah task selesai, tambahkan catatan ke `DEVELOPMENT_ACTIVITY_LOG.md` di bawah tanggal hari itu.
- Jangan menambah backend, database, atau dependency tanpa kebutuhan yang jelas.
- Jangan melaporkan sesuatu berhasil sebelum diperiksa.
