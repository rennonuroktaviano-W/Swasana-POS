-- Modal per porsi. Perubahan modal menambah baris baru supaya laporan lama tetap.
create table public.menu_costs (
  menu_id text not null,
  variant_id text not null,
  valid_from text not null,
  cost integer not null check (cost > 0),
  primary key (menu_id, variant_id, valid_from)
);

-- Biaya operasional di luar gaji dan bahan menu.
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  day text not null,
  category text not null,
  amount integer not null check (amount > 0),
  note text not null default '',
  created_at timestamptz not null default now()
);
create index expenses_day on public.expenses (day);

alter table public.menu_costs enable row level security;
alter table public.expenses enable row level security;
