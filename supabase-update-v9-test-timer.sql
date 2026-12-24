-- Pro-NITTT V8.4: Test timer history
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.
-- Practice Quiz / Weak Topic Practice: 15 minutes.
-- Grand Test: 100 minutes.
-- Extra time is stored separately when a learner submits after the limit.

alter table public.attempts add column if not exists duration_seconds int;
alter table public.attempts add column if not exists allowed_seconds int;
alter table public.attempts add column if not exists extra_seconds int;

create index if not exists attempts_user_created_idx
  on public.attempts(user_id, created_at desc);
