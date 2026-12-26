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
  duration_seconds int,
  allowed_seconds int,
  extra_seconds int,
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

-- Compatibility fix for older Pro-NITTT profiles tables.
-- Older databases may have only id/email/name/phone/medium/role.
-- Add every profile column used by the current app before creating leaderboard.
create table if not exists public.profiles (
  id uuid primary key,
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

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists name text;
alter table public.profiles add column if not exists mobile text;
alter table public.profiles add column if not exists dept text;
alter table public.profiles add column if not exists college text;
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists state text;
alter table public.profiles add column if not exists exp text;
alter table public.profiles add column if not exists created_at timestamptz default now();
alter table public.profiles add column if not exists updated_at timestamptz default now();

alter table public.profiles enable row level security;

drop policy if exists "profiles own or admin" on public.profiles;
create policy "profiles own or admin"
  on public.profiles
  for all to authenticated
  using (id::text = auth.uid()::text or public.is_pronittt_admin())
  with check (id::text = auth.uid()::text or public.is_pronittt_admin());

grant select, insert, update, delete on public.profiles to authenticated;

-- Compatibility fix for older attempts tables.
alter table public.attempts add column if not exists user_id uuid;
alter table public.attempts add column if not exists module_id int;
alter table public.attempts add column if not exists type text;
alter table public.attempts add column if not exists quiz_no int;
alter table public.attempts add column if not exists score int;
alter table public.attempts add column if not exists total int;
alter table public.attempts add column if not exists duration_seconds int;
alter table public.attempts add column if not exists allowed_seconds int;
alter table public.attempts add column if not exists extra_seconds int;
alter table public.attempts add column if not exists created_at timestamptz default now();

-- Pro-NITTT V4 update: Leaderboard + Payments + Weak Topics
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.

create table if not exists public.payments (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  email text,
  plan_key text,
  module_id int,
  amount int,
  title text,
  status text default 'claimed_paid',
  created_at timestamptz default now()
);

create table if not exists public.question_attempts (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  module_id int,
  topic text,
  question_key text,
  question text,
  correct boolean,
  created_at timestamptz default now()
);

create index if not exists payments_user_idx on public.payments(user_id, created_at desc);
create index if not exists question_attempts_user_idx on public.question_attempts(user_id, created_at desc);
create index if not exists question_attempts_topic_idx on public.question_attempts(user_id, module_id, topic);

alter table public.payments enable row level security;
alter table public.question_attempts enable row level security;

drop policy if exists "payments own or admin" on public.payments;
create policy "payments own or admin" on public.payments
  for all to authenticated
  using (user_id = auth.uid() or public.is_pronittt_admin())
  with check (user_id = auth.uid() or public.is_pronittt_admin());

drop policy if exists "question attempts own or admin" on public.question_attempts;
create policy "question attempts own or admin" on public.question_attempts
  for all to authenticated
  using (user_id = auth.uid() or public.is_pronittt_admin())
  with check (user_id = auth.uid() or public.is_pronittt_admin());

create or replace view public.leaderboard as
with best_scores as (
  select user_id, module_id, type, quiz_no, max(score) as best_score
  from public.attempts
  where type in ('quiz', 'grand')
  group by user_id, module_id, type, quiz_no
),
best_totals as (
  select user_id, coalesce(sum(best_score), 0) as best_points
  from best_scores
  group by user_id
),
attempt_totals as (
  select
    user_id,
    count(*)::int as attempts_count,
    count(*) filter (where type = 'grand')::int as grand_attempts,
    coalesce(max(score) filter (where type = 'grand'), 0)::int as grand_best,
    count(distinct module_id)::int as modules_attempted
  from public.attempts
  where type in ('quiz', 'grand')
  group by user_id
)
select
  p.id as user_id,
  case
    when p.name is null or btrim(p.name) = '' then 'Technical Teacher'
    when position(' ' in btrim(p.name)) > 0 then split_part(btrim(p.name), ' ', 1) || ' ' || left(split_part(btrim(p.name), ' ', 2), 1) || '.'
    else btrim(p.name)
  end as display_name,
  coalesce(p.dept, '') as dept,
  (coalesce(b.best_points, 0) + coalesce(a.attempts_count, 0) * 2 + coalesce(a.grand_attempts, 0) * 5)::int as points,
  coalesce(a.attempts_count, 0) as attempts_count,
  coalesce(a.grand_attempts, 0) as grand_attempts,
  coalesce(a.grand_best, 0) as grand_best,
  coalesce(a.modules_attempted, 0) as modules_attempted
from public.profiles p
join attempt_totals a on a.user_id = p.id
left join best_totals b on b.user_id = p.id
order by points desc, grand_best desc, attempts_count desc;

grant select on public.leaderboard to anon, authenticated;

-- Pro-NITTT V5 update: Podcast Audio Upload + Player
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'podcasts',
  'podcasts',
  true,
  52428800,
  array['audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/wav','audio/x-wav','audio/ogg']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.module_podcasts (
  module_id int primary key check (module_id between 1 and 8),
  title text,
  description text,
  audio_url text,
  storage_path text,
  duration_seconds int default 0,
  file_size bigint default 0,
  updated_at timestamptz default now()
);

alter table public.module_podcasts enable row level security;

drop policy if exists "podcasts public read" on public.module_podcasts;
create policy "podcasts public read" on public.module_podcasts
  for select to anon, authenticated
  using (true);

drop policy if exists "podcasts admin write" on public.module_podcasts;
create policy "podcasts admin write" on public.module_podcasts
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

drop policy if exists "podcast files public read" on storage.objects;
create policy "podcast files public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'podcasts');

drop policy if exists "podcast files admin insert" on storage.objects;
create policy "podcast files admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'podcasts' and public.is_pronittt_admin());

drop policy if exists "podcast files admin update" on storage.objects;
create policy "podcast files admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'podcasts' and public.is_pronittt_admin())
  with check (bucket_id = 'podcasts' and public.is_pronittt_admin());

drop policy if exists "podcast files admin delete" on storage.objects;
create policy "podcast files admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'podcasts' and public.is_pronittt_admin());

-- Pro-NITTT V6 update: Upload History, Delete, Replace, Restore
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.

create table if not exists public.upload_history (
  id bigint generated always as identity primary key,
  module_id int not null check (module_id between 1 and 8),
  resource_type text not null check (resource_type in ('questions', 'resources', 'podcast', 'comics')),
  file_name text not null,
  item_count int not null default 0,
  counts jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active', 'replaced', 'deleted')),
  action text not null default 'uploaded',
  storage_path text,
  uploaded_by text,
  snapshot jsonb,
  has_snapshot boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.upload_history add column if not exists counts jsonb not null default '{}'::jsonb;
alter table public.upload_history add column if not exists action text not null default 'uploaded';
alter table public.upload_history add column if not exists storage_path text;
alter table public.upload_history add column if not exists uploaded_by text;
alter table public.upload_history add column if not exists snapshot jsonb;
alter table public.upload_history add column if not exists has_snapshot boolean not null default false;
alter table public.upload_history add column if not exists notes text;
alter table public.upload_history add column if not exists updated_at timestamptz not null default now();
alter table public.upload_history add column if not exists deleted_at timestamptz;

create index if not exists upload_history_module_idx
  on public.upload_history(module_id, resource_type, status, created_at desc);
create index if not exists upload_history_created_idx
  on public.upload_history(created_at desc);

-- If duplicate active rows ever exist, keep only the latest active version.
with ranked as (
  select id,
         row_number() over (
           partition by module_id, resource_type,
             case when resource_type = 'questions' then coalesce(counts ->> 'SetNo', '1') else '' end
           order by created_at desc, id desc
         ) as rn
  from public.upload_history
  where status = 'active'
)
update public.upload_history h
set status = 'replaced', action = 'replaced', updated_at = now()
from ranked r
where h.id = r.id and r.rn > 1;

-- V7 set-aware active indexes are created in the V7 section below.

alter table public.upload_history enable row level security;

drop policy if exists "upload history admin only" on public.upload_history;
create policy "upload history admin only" on public.upload_history
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

grant select, insert, update, delete on public.upload_history to authenticated;
grant usage, select on sequence public.upload_history_id_seq to authenticated;

-- Pro-NITTT V7 update: 5+ Grand Tests per Module
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.
--
-- Result:
-- * Existing 100Qs in module_questions becomes Grand Test 1.
-- * Every new 100Qs CSV becomes Grand Test 2, 3, 4, 5, 6... separately.
-- * Old Grand Tests are NOT replaced when a new set is uploaded.
-- * Upload History can keep one active row for every Grand Test set.

create table if not exists public.module_question_sets (
  module_id int not null check (module_id between 1 and 8),
  set_no int not null check (set_no > 0),
  title text,
  file_name text,
  questions jsonb not null default '[]'::jsonb,
  question_count int not null default 0 check (question_count >= 0),
  status text not null default 'active' check (status in ('active', 'deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (module_id, set_no)
);

alter table public.module_question_sets add column if not exists title text;
alter table public.module_question_sets add column if not exists file_name text;
alter table public.module_question_sets add column if not exists questions jsonb not null default '[]'::jsonb;
alter table public.module_question_sets add column if not exists question_count int not null default 0;
alter table public.module_question_sets add column if not exists status text not null default 'active';
alter table public.module_question_sets add column if not exists created_at timestamptz not null default now();
alter table public.module_question_sets add column if not exists updated_at timestamptz not null default now();
alter table public.module_question_sets add column if not exists updated_by text;

create index if not exists module_question_sets_status_idx
  on public.module_question_sets(module_id, status, set_no);

-- Existing single question bank becomes Grand Test 1.
-- on conflict do nothing protects a newer Grand Test 1 / deleted tombstone.
insert into public.module_question_sets (
  module_id, set_no, title, file_name, questions, question_count,
  status, created_at, updated_at, updated_by
)
select
  q.module_id,
  1,
  'Grand Test 1',
  coalesce(
    (
      select h.file_name
      from public.upload_history h
      where h.module_id = q.module_id
        and h.resource_type = 'questions'
        and h.status = 'active'
      order by h.created_at desc, h.id desc
      limit 1
    ),
    'Existing Questions CSV'
  ),
  q.questions,
  case when jsonb_typeof(q.questions) = 'array' then jsonb_array_length(q.questions) else 0 end,
  'active',
  coalesce(q.updated_at, now()),
  coalesce(q.updated_at, now()),
  q.updated_by
from public.module_questions q
where q.module_id between 1 and 8
on conflict (module_id, set_no) do nothing;

-- Mark all pre-V7 question history rows as Grand Test 1.
update public.upload_history
set counts = coalesce(counts, '{}'::jsonb) || jsonb_build_object(
  'GrandTest', 1,
  'SetNo', 1,
  'PracticeQuizzes', '1-5'
)
where resource_type = 'questions'
  and not (coalesce(counts, '{}'::jsonb) ? 'SetNo');

-- If duplicate active history rows ever exist for the same set, keep latest.
with ranked as (
  select id,
         row_number() over (
           partition by
             module_id,
             resource_type,
             case
               when resource_type = 'questions' then coalesce(counts ->> 'SetNo', '1')
               else ''
             end
           order by created_at desc, id desc
         ) as rn
  from public.upload_history
  where status = 'active'
)
update public.upload_history h
set status = 'replaced', action = 'replaced', updated_at = now()
from ranked r
where h.id = r.id and r.rn > 1;

-- V6 allowed only one active upload per module/resource.
-- V7 removes that restriction for question sets.
drop index if exists public.upload_history_one_active_idx;

create unique index if not exists upload_history_one_active_question_set_idx
  on public.upload_history(module_id, (coalesce(counts ->> 'SetNo', '1')))
  where status = 'active' and resource_type = 'questions';

create unique index if not exists upload_history_one_active_resource_idx
  on public.upload_history(module_id, resource_type)
  where status = 'active' and resource_type in ('resources', 'podcast');

alter table public.module_question_sets enable row level security;

drop policy if exists "question sets public read active" on public.module_question_sets;
create policy "question sets public read active"
  on public.module_question_sets
  for select to anon, authenticated
  using (status = 'active' or public.is_pronittt_admin());

drop policy if exists "question sets admin write" on public.module_question_sets;
create policy "question sets admin write"
  on public.module_question_sets
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

grant select on public.module_question_sets to anon, authenticated;
grant insert, update, delete on public.module_question_sets to authenticated;

-- Compatibility fix for older Pro-NITTT databases.
-- Some databases already had an attempts table without type/quiz_no columns.
-- CREATE TABLE IF NOT EXISTS does not add columns to an existing table,
-- so add every column required by the current app explicitly.
create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid,
  module_id int,
  type text,
  quiz_no int,
  score int,
  total int,
  created_at timestamptz default now()
);

alter table public.attempts add column if not exists user_id uuid;
alter table public.attempts add column if not exists module_id int;
alter table public.attempts add column if not exists type text;
alter table public.attempts add column if not exists quiz_no int;
alter table public.attempts add column if not exists score int;
alter table public.attempts add column if not exists total int;
alter table public.attempts add column if not exists duration_seconds int;
alter table public.attempts add column if not exists allowed_seconds int;
alter table public.attempts add column if not exists extra_seconds int;
alter table public.attempts add column if not exists created_at timestamptz default now();

create index if not exists attempts_user_module_idx
  on public.attempts(user_id, module_id, type, quiz_no);

alter table public.attempts enable row level security;

drop policy if exists "attempts own or admin" on public.attempts;
create policy "attempts own or admin"
  on public.attempts
  for all to authenticated
  using (user_id::text = auth.uid()::text or public.is_pronittt_admin())
  with check (user_id::text = auth.uid()::text or public.is_pronittt_admin());

grant select, insert, update, delete on public.attempts to authenticated;

-- Old Grand Test attempts were stored with quiz_no = 0. They are Grand Test 1.
update public.attempts
set quiz_no = 1
where "type" = 'grand' and coalesce(quiz_no, 0) = 0;

-- Recreate leaderboard after attempts compatibility columns are ready.
-- This also fixes databases where the V4 leaderboard view could not be created.
drop view if exists public.leaderboard;
create view public.leaderboard as
with best_scores as (
  select user_id, module_id, type, quiz_no, max(score) as best_score
  from public.attempts
  where type in ('quiz', 'grand')
  group by user_id, module_id, type, quiz_no
),
best_totals as (
  select user_id, coalesce(sum(best_score), 0) as best_points
  from best_scores
  group by user_id
),
attempt_totals as (
  select
    user_id,
    count(*)::int as attempts_count,
    count(*) filter (where type = 'grand')::int as grand_attempts,
    coalesce(max(score) filter (where type = 'grand'), 0)::int as grand_best,
    count(distinct module_id)::int as modules_attempted
  from public.attempts
  where type in ('quiz', 'grand')
  group by user_id
)
select
  p.id as user_id,
  case
    when p.name is null or btrim(p.name) = '' then 'Technical Teacher'
    when position(' ' in btrim(p.name)) > 0 then split_part(btrim(p.name), ' ', 1) || ' ' || left(split_part(btrim(p.name), ' ', 2), 1) || '.'
    else btrim(p.name)
  end as display_name,
  coalesce(p.dept, '') as dept,
  (coalesce(b.best_points, 0) + coalesce(a.attempts_count, 0) * 2 + coalesce(a.grand_attempts, 0) * 5)::int as points,
  coalesce(a.attempts_count, 0) as attempts_count,
  coalesce(a.grand_attempts, 0) as grand_attempts,
  coalesce(a.grand_best, 0) as grand_best,
  coalesce(a.modules_attempted, 0) as modules_attempted
from public.profiles p
join attempt_totals a on a.user_id::text = p.id::text
left join best_totals b on b.user_id::text = p.id::text
order by points desc, grand_best desc, attempts_count desc;

grant select on public.leaderboard to anon, authenticated;

-- Verification result: one row per module showing active Grand Test sets.
select
  module_id,
  count(*) filter (where status = 'active') as active_grand_tests,
  coalesce(sum(question_count) filter (where status = 'active'), 0) as active_questions
from public.module_question_sets
group by module_id
order by module_id;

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

-- Pro-NITTT V8.9 update: Comic PDF Parts
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.
--
-- Result:
-- * New public Storage bucket: comics (PDF only, maximum 50 MB per file)
-- * New table: module_comics (one row for every Module + Part)
-- * Part 1, Part 2, Part 3... remain separate and can be replaced/deleted separately
-- * Upload History accepts resource_type = 'comics'

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'comics',
  'comics',
  true,
  52428800,
  array['application/pdf']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.module_comics (
  module_id int not null check (module_id between 1 and 8),
  part_no int not null check (part_no between 1 and 99),
  title text,
  description text,
  file_name text,
  pdf_url text not null,
  storage_path text,
  file_size bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (module_id, part_no)
);

alter table public.module_comics add column if not exists title text;
alter table public.module_comics add column if not exists description text;
alter table public.module_comics add column if not exists file_name text;
alter table public.module_comics add column if not exists pdf_url text;
alter table public.module_comics add column if not exists storage_path text;
alter table public.module_comics add column if not exists file_size bigint not null default 0;
alter table public.module_comics add column if not exists created_at timestamptz not null default now();
alter table public.module_comics add column if not exists updated_at timestamptz not null default now();
alter table public.module_comics add column if not exists updated_by text;

create index if not exists module_comics_module_part_idx
  on public.module_comics(module_id, part_no);

alter table public.module_comics enable row level security;

drop policy if exists "comics public read" on public.module_comics;
create policy "comics public read" on public.module_comics
  for select to anon, authenticated
  using (true);

drop policy if exists "comics admin write" on public.module_comics;
create policy "comics admin write" on public.module_comics
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

grant select on public.module_comics to anon, authenticated;
grant insert, update, delete on public.module_comics to authenticated;

drop policy if exists "comic files public read" on storage.objects;
create policy "comic files public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'comics');

drop policy if exists "comic files admin insert" on storage.objects;
create policy "comic files admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'comics' and public.is_pronittt_admin());

drop policy if exists "comic files admin update" on storage.objects;
create policy "comic files admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'comics' and public.is_pronittt_admin())
  with check (bucket_id = 'comics' and public.is_pronittt_admin());

drop policy if exists "comic files admin delete" on storage.objects;
create policy "comic files admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'comics' and public.is_pronittt_admin());

-- Upload History: allow Comic PDF Parts.
create table if not exists public.upload_history (
  id bigint generated always as identity primary key,
  module_id int not null check (module_id between 1 and 8),
  resource_type text not null check (resource_type in ('questions', 'resources', 'podcast', 'comics')),
  file_name text not null,
  item_count int not null default 0,
  counts jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active', 'replaced', 'deleted')),
  action text not null default 'uploaded',
  storage_path text,
  uploaded_by text,
  snapshot jsonb,
  has_snapshot boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.upload_history'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%resource_type%'
  loop
    execute format('alter table public.upload_history drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.upload_history
  add constraint upload_history_resource_type_check
  check (resource_type in ('questions', 'resources', 'podcast', 'comics'));

-- If duplicate active comic rows ever exist for one Part, keep only the latest.
with ranked as (
  select id,
         row_number() over (
           partition by module_id, coalesce(counts ->> 'PartNo', counts ->> 'SetNo', '1')
           order by created_at desc, id desc
         ) as rn
  from public.upload_history
  where status = 'active' and resource_type = 'comics'
)
update public.upload_history h
set status = 'replaced', action = 'replaced', updated_at = now()
from ranked r
where h.id = r.id and r.rn > 1;

create unique index if not exists upload_history_one_active_comic_part_idx
  on public.upload_history(module_id, (coalesce(counts ->> 'PartNo', counts ->> 'SetNo', '1')))
  where status = 'active' and resource_type = 'comics';

alter table public.upload_history enable row level security;

drop policy if exists "upload history admin only" on public.upload_history;
create policy "upload history admin only" on public.upload_history
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

grant select, insert, update, delete on public.upload_history to authenticated;
grant usage, select on sequence public.upload_history_id_seq to authenticated;

-- Optional verification after running:
-- select module_id, part_no, title, file_name, file_size, updated_at
-- from public.module_comics order by module_id, part_no;

-- V8.9.9: Module Summary Video (YouTube embed)
create table if not exists public.module_summary_videos (
  module_id int primary key check (module_id between 1 and 8),
  title text,
  description text,
  youtube_url text not null,
  video_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.module_summary_videos add column if not exists title text;
alter table public.module_summary_videos add column if not exists description text;
alter table public.module_summary_videos add column if not exists youtube_url text;
alter table public.module_summary_videos add column if not exists video_id text;
alter table public.module_summary_videos add column if not exists created_at timestamptz not null default now();
alter table public.module_summary_videos add column if not exists updated_at timestamptz not null default now();
alter table public.module_summary_videos add column if not exists updated_by text;

alter table public.module_summary_videos enable row level security;

drop policy if exists "summary videos public read" on public.module_summary_videos;
create policy "summary videos public read" on public.module_summary_videos
  for select to anon, authenticated
  using (true);

drop policy if exists "summary videos admin write" on public.module_summary_videos;
create policy "summary videos admin write" on public.module_summary_videos
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

grant select on public.module_summary_videos to anon, authenticated;
grant insert, update, delete on public.module_summary_videos to authenticated;
