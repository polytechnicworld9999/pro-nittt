-- V7 NOTE: Multi Grand Test kosam supabase-update-v7-multi-grand-tests.sql kuda run cheyyali.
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

create unique index if not exists upload_history_one_active_question_set_idx
  on public.upload_history(module_id, (coalesce(counts ->> 'SetNo', '1')))
  where status = 'active' and resource_type = 'questions';

create unique index if not exists upload_history_one_active_resource_idx
  on public.upload_history(module_id, resource_type)
  where status = 'active' and resource_type in ('resources', 'podcast');

alter table public.upload_history enable row level security;

drop policy if exists "upload history admin only" on public.upload_history;
create policy "upload history admin only" on public.upload_history
  for all to authenticated
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

grant select, insert, update, delete on public.upload_history to authenticated;
grant usage, select on sequence public.upload_history_id_seq to authenticated;
