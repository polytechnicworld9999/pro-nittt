-- Pro-NITTT V8: Learner Feedback + Admin Unlock Access
-- Run this full file once in Supabase > SQL Editor.
-- Safe to run again. Existing feedback, unlocks and learner data are not deleted.

create extension if not exists pgcrypto;

-- Admin helper (kept safe if V8 SQL is run separately)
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
    select 1
    from public.pronittt_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Learner feedback inbox
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  name text,
  mobile text,
  category text not null default 'Content',
  module_id int,
  rating int,
  subject text,
  message text not null,
  page_context text,
  status text not null default 'new',
  admin_note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.feedback add column if not exists user_id uuid;
alter table public.feedback add column if not exists email text;
alter table public.feedback add column if not exists name text;
alter table public.feedback add column if not exists mobile text;
alter table public.feedback add column if not exists category text default 'Content';
alter table public.feedback add column if not exists module_id int;
alter table public.feedback add column if not exists rating int;
alter table public.feedback add column if not exists subject text;
alter table public.feedback add column if not exists message text;
alter table public.feedback add column if not exists page_context text;
alter table public.feedback add column if not exists status text default 'new';
alter table public.feedback add column if not exists admin_note text;
alter table public.feedback add column if not exists created_at timestamptz default now();
alter table public.feedback add column if not exists updated_at timestamptz default now();

update public.feedback set category = 'Content' where category is null or btrim(category) = '';
update public.feedback set status = 'new' where status is null or btrim(status) = '';
update public.feedback set created_at = now() where created_at is null;
update public.feedback set updated_at = created_at where updated_at is null;

create index if not exists feedback_user_created_idx on public.feedback(user_id, created_at desc);
create index if not exists feedback_status_created_idx on public.feedback(status, created_at desc);
create index if not exists feedback_category_created_idx on public.feedback(category, created_at desc);
create index if not exists feedback_module_idx on public.feedback(module_id);

alter table public.feedback enable row level security;

drop policy if exists "feedback insert own" on public.feedback;
create policy "feedback insert own"
on public.feedback
for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "feedback select own or admin" on public.feedback;
create policy "feedback select own or admin"
on public.feedback
for select
to authenticated
using (user_id = auth.uid() or public.is_pronittt_admin());

drop policy if exists "feedback admin update" on public.feedback;
create policy "feedback admin update"
on public.feedback
for update
to authenticated
using (public.is_pronittt_admin())
with check (public.is_pronittt_admin());

drop policy if exists "feedback admin delete" on public.feedback;
create policy "feedback admin delete"
on public.feedback
for delete
to authenticated
using (public.is_pronittt_admin());

grant select, insert, update, delete on public.feedback to authenticated;

-- Existing unlocks table: make admin grant/revoke reliable
create table if not exists public.unlocks (
  user_id uuid references auth.users(id) on delete cascade,
  unlock_key text,
  created_at timestamptz default now(),
  primary key (user_id, unlock_key)
);

alter table public.unlocks add column if not exists created_at timestamptz default now();

-- Remove exact duplicates only if an older table was created without the primary key.
delete from public.unlocks a
using public.unlocks b
where a.ctid < b.ctid
  and a.user_id = b.user_id
  and a.unlock_key = b.unlock_key;

create unique index if not exists unlocks_user_key_unique_idx
on public.unlocks(user_id, unlock_key);

alter table public.unlocks enable row level security;

drop policy if exists "unlocks own or admin" on public.unlocks;
create policy "unlocks own or admin"
on public.unlocks
for all
to authenticated
using (user_id = auth.uid() or public.is_pronittt_admin())
with check (user_id = auth.uid() or public.is_pronittt_admin());

grant select, insert, update, delete on public.unlocks to authenticated;

-- Admin unlock / revoke audit history
create table if not exists public.unlock_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  unlock_key text not null,
  title text,
  action text not null default 'grant',
  reason text,
  note text,
  granted_by text,
  created_at timestamptz default now()
);

alter table public.unlock_grants add column if not exists user_id uuid;
alter table public.unlock_grants add column if not exists email text;
alter table public.unlock_grants add column if not exists unlock_key text;
alter table public.unlock_grants add column if not exists title text;
alter table public.unlock_grants add column if not exists action text default 'grant';
alter table public.unlock_grants add column if not exists reason text;
alter table public.unlock_grants add column if not exists note text;
alter table public.unlock_grants add column if not exists granted_by text;
alter table public.unlock_grants add column if not exists created_at timestamptz default now();

create index if not exists unlock_grants_created_idx on public.unlock_grants(created_at desc);
create index if not exists unlock_grants_user_idx on public.unlock_grants(user_id, created_at desc);

alter table public.unlock_grants enable row level security;

drop policy if exists "unlock grants admin only" on public.unlock_grants;
create policy "unlock grants admin only"
on public.unlock_grants
for all
to authenticated
using (public.is_pronittt_admin())
with check (public.is_pronittt_admin());

grant select, insert, update, delete on public.unlock_grants to authenticated;

-- Verification
select 'feedback' as table_name, count(*) as total_rows from public.feedback
union all
select 'unlocks', count(*) from public.unlocks
union all
select 'unlock_grants', count(*) from public.unlock_grants;

select category, status, count(*) as feedback_count
from public.feedback
group by category, status
order by category, status;
