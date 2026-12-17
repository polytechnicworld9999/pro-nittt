-- Run this once in Supabase > SQL Editor (optional, for cross-device member list)
create table if not exists public.pronittt_members (
  mobile text primary key,
  email text,
  name text,
  dept text,
  college text,
  city text,
  state text,
  exp text,
  created_at timestamptz default now()
);

create table if not exists public.pronittt_activities (
  id bigint generated always as identity primary key,
  mobile text,
  action text,
  details text,
  created_at timestamptz default now()
);

alter table public.pronittt_members enable row level security;
alter table public.pronittt_activities enable row level security;

drop policy if exists "pronittt members anon all" on public.pronittt_members;
create policy "pronittt members anon all" on public.pronittt_members
  for all to anon using (true) with check (true);

drop policy if exists "pronittt activities anon all" on public.pronittt_activities;
create policy "pronittt activities anon all" on public.pronittt_activities
  for all to anon using (true) with check (true);
