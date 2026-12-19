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
