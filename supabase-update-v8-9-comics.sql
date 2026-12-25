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
