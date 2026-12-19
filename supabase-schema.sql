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
  resource_type text not null check (resource_type in ('questions', 'resources', 'podcast')),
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
           partition by module_id, resource_type
           order by created_at desc, id desc
         ) as rn
  from public.upload_history
  where status = 'active'
)
update public.upload_history h
set status = 'replaced', action = 'replaced', updated_at = now()
from ranked r
where h.id = r.id and r.rn > 1;

create unique index if not exists upload_history_one_active_idx
  on public.upload_history(module_id, resource_type)
  where status = 'active';

alter table public.upload_history enable row level security;

drop policy if exists "upload history admin only" on public.upload_history;
create policy "upload history admin only" on public.upload_history
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

grant select, insert, update, delete on public.upload_history to authenticated;
grant usage, select on sequence public.upload_history_id_seq to authenticated;
