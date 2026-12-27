-- Pro-NITTT V8.9.11 Email System
-- Run once in Supabase SQL Editor.
-- These tables are used only by Vercel serverless functions with the service role key.

create extension if not exists pgcrypto;

create table if not exists public.email_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  email text not null,
  event_type text not null,
  event_key text not null,
  subject text,
  status text not null default 'sending',
  provider_id text,
  error text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, event_key)
);

create index if not exists email_events_user_created_idx
  on public.email_events (user_id, created_at desc);

create index if not exists email_events_status_created_idx
  on public.email_events (status, created_at desc);

create table if not exists public.email_preferences (
  user_id uuid primary key,
  email text,
  progress_reminders boolean not null default true,
  unsubscribe_token uuid not null default gen_random_uuid(),
  last_progress_email_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists email_preferences_unsubscribe_token_idx
  on public.email_preferences (unsubscribe_token);

alter table public.email_events enable row level security;
alter table public.email_preferences enable row level security;

-- No public RLS policies are created on purpose.
-- Browser users cannot read/write these tables directly.
-- Vercel serverless functions use SUPABASE_SERVICE_ROLE_KEY, which bypasses RLS.
