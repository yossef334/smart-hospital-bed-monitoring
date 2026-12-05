-- WardPulse Bed Control — Supabase PostgreSQL Schema & Permissions
-- Matches the live 12-department, 72-anonymous-bed schema with zero real names and zero sensors.

create table if not exists public.departments (
  id text primary key,
  name_en text not null,
  name_ar text not null,
  sort_order integer not null default 0
);

create table if not exists public.beds (
  id text primary key,
  bed_code text not null unique,
  department_id text not null references public.departments(id) on delete cascade,
  status text not null check (status in ('available', 'occupied', 'cleaning')),
  case_code text null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_beds_department_id on public.beds(department_id);
create index if not exists idx_beds_status on public.beds(status);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  bed_code text null,
  department_id text not null references public.departments(id) on delete cascade,
  message_en text not null,
  message_ar text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_alerts_created_at on public.alerts(created_at desc);
create index if not exists idx_alerts_is_read on public.alerts(is_read);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  bed_code text not null,
  department_id text not null references public.departments(id) on delete cascade,
  actor_id text not null,
  actor_role text not null check (actor_role in ('nurse', 'staff')),
  action_en text not null,
  action_ar text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.departments to anon, authenticated;
grant select, insert, update, delete on table public.beds to anon, authenticated;
grant select, insert, update, delete on table public.alerts to anon, authenticated;
grant select, insert, update, delete on table public.activity_logs to anon, authenticated;

alter table public.departments enable row level security;
alter table public.beds enable row level security;
alter table public.alerts enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "Allow anon read departments" on public.departments;
create policy "Allow anon read departments" on public.departments for select to anon, authenticated using (true);
drop policy if exists "Allow anon write departments" on public.departments;
create policy "Allow anon write departments" on public.departments for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon read beds" on public.beds;
create policy "Allow anon read beds" on public.beds for select to anon, authenticated using (true);
drop policy if exists "Allow anon write beds" on public.beds;
create policy "Allow anon write beds" on public.beds for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon read alerts" on public.alerts;
create policy "Allow anon read alerts" on public.alerts for select to anon, authenticated using (true);
drop policy if exists "Allow anon write alerts" on public.alerts;
create policy "Allow anon write alerts" on public.alerts for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon read activity_logs" on public.activity_logs;
create policy "Allow anon read activity_logs" on public.activity_logs for select to anon, authenticated using (true);
drop policy if exists "Allow anon write activity_logs" on public.activity_logs;
create policy "Allow anon write activity_logs" on public.activity_logs for all to anon, authenticated using (true) with check (true);
