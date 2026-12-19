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
