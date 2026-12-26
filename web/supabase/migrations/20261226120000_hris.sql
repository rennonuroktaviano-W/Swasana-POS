-- Percobaan masuk dihitung terpisah untuk kasir, admin, dan tiap karyawan.
alter table public.login_failures add column scope text not null default 'kasir';
drop index public.login_failures_time;
create index login_failures_scope on public.login_failures (scope, failed_at);

create table public.admins (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  -- Naik saat password diganti, supaya semua sesi lama berakhir.
  session_version integer not null default 1,
  created_at timestamptz not null default now()
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  phone text not null default '',
  position text not null,
  pay_type text not null check (pay_type in ('bulanan', 'harian')),
  pay_amount integer not null check (pay_amount >= 0),
  leave_quota integer not null default 12 check (leave_quota >= 0),
  joined_on text not null,
  active boolean not null default true,
  pin_hash text not null,
  session_version integer not null default 1,
  created_at timestamptz not null default now()
);

-- Satu baris saja: aturan toko untuk absensi dan gaji.
create table public.hris_settings (
  id boolean primary key default true check (id),
  latitude double precision,
  longitude double precision,
  radius_m integer not null default 100 check (radius_m between 20 and 1000),
  late_tolerance integer not null default 10 check (late_tolerance >= 0),
  late_fee integer not null default 0 check (late_fee >= 0),
  shifts jsonb not null default
    '[{"name":"Pagi","start":"09:00","end":"17:00"},{"name":"Malam","start":"16:00","end":"00:00"}]'
);
insert into public.hris_settings default values;

create table public.schedules (
  employee_id uuid not null references public.employees (id) on delete cascade,
  day text not null,
  shift text not null,
  start_time text not null,
  end_time text not null,
  primary key (employee_id, day)
);
create index schedules_day on public.schedules (day);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees (id) on delete cascade,
  day text not null,
  clock_in timestamptz not null,
  clock_out timestamptz,
  late_minutes integer not null default 0,
  in_distance integer,
  out_distance integer,
  -- Pernah diisi atau dibetulkan admin.
  corrected boolean not null default false,
  unique (employee_id, day)
);
create index attendance_day on public.attendance (day);

create table public.attendance_photos (
  attendance_id uuid not null references public.attendance (id) on delete cascade,
  kind text not null check (kind in ('masuk', 'pulang')),
  image bytea not null,
  created_at timestamptz not null default now(),
  primary key (attendance_id, kind)
);
create index attendance_photos_time on public.attendance_photos (created_at);

create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees (id) on delete cascade,
  type text not null check (type in ('cuti', 'izin', 'sakit')),
  start_day text not null,
  end_day text not null,
  reason text not null,
  status text not null default 'menunggu'
    check (status in ('menunggu', 'disetujui', 'ditolak')),
  note text not null default '',
  created_at timestamptz not null default now(),
  check (end_day >= start_day)
);
create index leave_requests_employee on public.leave_requests (employee_id, start_day);

create table public.payrolls (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees (id) on delete restrict,
  month text not null,
  pay_type text not null,
  pay_amount integer not null,
  days_present integer not null,
  late_minutes integer not null,
  base integer not null,
  late_deduction integer not null,
  bonus integer not null default 0 check (bonus >= 0),
  deduction integer not null default 0 check (deduction >= 0),
  note text not null default '',
  paid_at timestamptz,
  unique (employee_id, month)
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index orders_day on public.orders (day);

-- Tanpa policy, hanya server web yang bisa membuka data karyawan.
alter table public.admins enable row level security;
alter table public.employees enable row level security;
alter table public.hris_settings enable row level security;
alter table public.schedules enable row level security;
alter table public.attendance enable row level security;
alter table public.attendance_photos enable row level security;
alter table public.leave_requests enable row level security;
alter table public.payrolls enable row level security;
alter table public.announcements enable row level security;
