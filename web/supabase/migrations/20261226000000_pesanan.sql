-- Pesanan dari kasir dan QR meja.
create table public.orders (
  id uuid primary key,
  day text not null,
  seq integer not null,
  source text not null check (source in ('meja', 'pos')),
  type text not null,
  table_no integer,
  customer text not null,
  items jsonb not null,
  subtotal integer not null,
  discount integer not null,
  total integer not null,
  status text not null check (status in ('baru', 'diproses', 'siap', 'selesai', 'batal')),
  payment jsonb,
  created_at timestamptz not null default now(),
  unique (day, seq)
);

create index orders_open on public.orders (created_at)
  where status in ('baru', 'diproses', 'siap');

-- PIN yang salah, untuk membatasi percobaan menebak PIN.
create table public.login_failures (
  id bigint generated always as identity primary key,
  failed_at timestamptz not null default now()
);

create index login_failures_time on public.login_failures (failed_at);

-- Tanpa policy, API publik Supabase tidak bisa membaca atau mengubah data.
-- Hanya server web (DATABASE_URL) yang punya akses.
alter table public.orders enable row level security;
alter table public.login_failures enable row level security;
