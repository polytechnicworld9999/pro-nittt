-- Pro-NITTT V8.9.9: Module Summary Video (YouTube embed)
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.
--
-- Result:
-- * New table: module_summary_videos (one Summary Video link per module)
-- * Admin pastes a YouTube link; learners watch it embedded in the Summary Video tab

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
