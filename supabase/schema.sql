-- Placement Tracker: tables, indexes, triggers and Row Level Security.
-- Run this whole file in the Supabase SQL editor (Project -> SQL Editor).
-- It is safe to run more than once.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- One row per signed-up user. The id is the Supabase auth user id.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  timezone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  company text not null,
  role text not null,
  job_url text,
  status text not null default 'wishlist'
    check (status in ('wishlist', 'applied', 'oa', 'interview', 'offer', 'rejected')),
  applied_on date,
  deadline_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rounds (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  -- Kept on this table too, so every RLS policy is the same simple check.
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null,
  scheduled_at timestamptz,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'done', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per item that a daily digest already mentioned.
create table if not exists public.reminders_sent (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null check (item_type in ('application', 'round')),
  item_id uuid not null,
  remind_date date not null,
  created_at timestamptz not null default now(),
  constraint reminders_sent_unique_per_day unique (item_type, item_id, remind_date)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists applications_user_deadline_idx
  on public.applications (user_id, deadline_at);

create index if not exists applications_user_status_idx
  on public.applications (user_id, status);

create index if not exists rounds_user_scheduled_idx
  on public.rounds (user_id, scheduled_at);

create index if not exists rounds_application_idx
  on public.rounds (application_id);

create index if not exists reminders_sent_user_date_idx
  on public.reminders_sent (user_id, remind_date);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

drop trigger if exists rounds_set_updated_at on public.rounds;
create trigger rounds_set_updated_at
  before update on public.rounds
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Create a profile row for every new auth user
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.rounds enable row level security;
alter table public.reminders_sent enable row level security;

-- profiles: a user reads and updates only their own row. Inserts come from the
-- trigger above, which runs as the table owner.
drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- applications
drop policy if exists "applications all own" on public.applications;
create policy "applications all own"
  on public.applications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- rounds
drop policy if exists "rounds all own" on public.rounds;
create policy "rounds all own"
  on public.rounds for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- reminders_sent: written only by the cron route with the service-role key,
-- which bypasses RLS. Users may read their own rows.
drop policy if exists "reminders_sent select own" on public.reminders_sent;
create policy "reminders_sent select own"
  on public.reminders_sent for select
  using (auth.uid() = user_id);
