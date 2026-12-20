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

-- Recreate leaderboard after attempts/profile compatibility columns are ready.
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
