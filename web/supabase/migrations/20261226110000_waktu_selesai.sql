-- Waktu pesanan selesai atau dibatalkan, untuk menghapusnya dari HP pelanggan.
alter table public.orders add column finished_at timestamptz;
