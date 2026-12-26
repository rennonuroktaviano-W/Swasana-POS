-- Kosong (null) berarti pelanggan membayar di kasir.
alter table public.orders
  add column qris_state text
    check (qris_state in ('kosong', 'menunggu', 'ditolak', 'disetujui')),
  add column qris_reason text not null default '',
  add column qris_duplicate boolean not null default false;

-- Bukti bayar dipisah supaya daftar pesanan tetap ringan.
create table public.payment_proofs (
  order_id uuid primary key references public.orders (id) on delete cascade,
  image bytea not null,
  hash text not null,
  created_at timestamptz not null default now()
);

create index payment_proofs_hash on public.payment_proofs (hash);
create index payment_proofs_time on public.payment_proofs (created_at);

-- Tanpa policy, hanya server web yang bisa membuka bukti bayar.
alter table public.payment_proofs enable row level security;
