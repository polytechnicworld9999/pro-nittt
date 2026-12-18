-- Pro-NITTT Google Login + Per Module Upload schema
-- Run once in Supabase > SQL Editor.
-- IMPORTANT: last section lo nee admin Gmail petti run cheyyi.

create table if not exists public.pronittt_admins (
  email text primary key,
  created_at timestamptz default now()
);

create or replace function public.is_pronittt_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.pronittt_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  mobile text,
  dept text,
  college text,
  city text,
  state text,
  exp text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  module_id int,
  type text,
  quiz_no int,
  score int,
  total int,
  created_at timestamptz default now()
);

create table if not exists public.unlocks (
  user_id uuid references auth.users(id) on delete cascade,
  unlock_key text,
  created_at timestamptz default now(),
  primary key (user_id, unlock_key)
);

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  flash_viewed jsonb default '{}'::jsonb,
  resources_viewed jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.activities (
  id bigint generated always as identity primary key,
  user_id uuid,
  email text,
  action text,
  details text,
  created_at timestamptz default now()
);

create table if not exists public.module_questions (
  module_id int primary key,
  questions jsonb not null,
  updated_at timestamptz default now(),
  updated_by text
);

create table if not exists public.module_resources (
  module_id int primary key,
  resources jsonb not null,
  updated_at timestamptz default now(),
  updated_by text
);

alter table public.pronittt_admins enable row level security;
alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
alter table public.unlocks enable row level security;
alter table public.user_progress enable row level security;
alter table public.activities enable row level security;
alter table public.module_questions enable row level security;
alter table public.module_resources enable row level security;

drop policy if exists "admins read own" on public.pronittt_admins;
create policy "admins read own" on public.pronittt_admins
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

drop policy if exists "profiles own or admin" on public.profiles;
create policy "profiles own or admin" on public.profiles
  for all to authenticated
  using (id = auth.uid() or public.is_pronittt_admin())
  with check (id = auth.uid() or public.is_pronittt_admin());

drop policy if exists "attempts own or admin" on public.attempts;
create policy "attempts own or admin" on public.attempts
  for all to authenticated
  using (user_id = auth.uid() or public.is_pronittt_admin())
  with check (user_id = auth.uid() or public.is_pronittt_admin());

drop policy if exists "unlocks own or admin" on public.unlocks;
create policy "unlocks own or admin" on public.unlocks
  for all to authenticated
  using (user_id = auth.uid() or public.is_pronittt_admin())
  with check (user_id = auth.uid() or public.is_pronittt_admin());

drop policy if exists "progress own or admin" on public.user_progress;
create policy "progress own or admin" on public.user_progress
  for all to authenticated
  using (user_id = auth.uid() or public.is_pronittt_admin())
  with check (user_id = auth.uid() or public.is_pronittt_admin());

drop policy if exists "activities insert own" on public.activities;
create policy "activities insert own" on public.activities
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "activities admin read" on public.activities;
create policy "activities admin read" on public.activities
  for select to authenticated
  using (public.is_pronittt_admin());

drop policy if exists "questions public read" on public.module_questions;
create policy "questions public read" on public.module_questions
  for select to anon, authenticated using (true);

drop policy if exists "questions admin write" on public.module_questions;
create policy "questions admin write" on public.module_questions
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

drop policy if exists "resources public read" on public.module_resources;
create policy "resources public read" on public.module_resources
  for select to anon, authenticated using (true);

drop policy if exists "resources admin write" on public.module_resources;
create policy "resources admin write" on public.module_resources
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

-- *** IKKADA NEE ADMIN GMAIL PETTI RUN CHEYYI ***
-- Example: insert into public.pronittt_admins(email) values ('yourname@gmail.com')
-- on conflict (email) do nothing;
insert into public.pronittt_admins(email) values ('CHANGE_THIS_TO_YOUR_ADMIN_GMAIL')
on conflict (email) do nothing;
