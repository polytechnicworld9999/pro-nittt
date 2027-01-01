-- Pro-NITTT v8.9.26: Announcement Manager + Offer/Coupon Control
-- Run once in Supabase SQL Editor. Safe to run again.

create table if not exists public.pronittt_admins (
  email text primary key,
  created_at timestamptz not null default now()
);

create or replace function public.is_pronittt_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.pronittt_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create table if not exists public.pronittt_site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.pronittt_site_settings enable row level security;

drop policy if exists "site settings public read" on public.pronittt_site_settings;
create policy "site settings public read"
  on public.pronittt_site_settings
  for select
  using (true);

drop policy if exists "site settings admin write" on public.pronittt_site_settings;
create policy "site settings admin write"
  on public.pronittt_site_settings
  for all
  using (public.is_pronittt_admin())
  with check (public.is_pronittt_admin());

insert into public.pronittt_site_settings (key, value)
values
  ('announcement', '{"enabled":false,"tag":"📢 ANNOUNCEMENT","title":"","message":"","points":"","buttonText":"","buttonUrl":"","color":"linear-gradient(135deg,#312e81,#7c3aed 55%,#db2777)","expiresAt":""}'::jsonb),
  ('offer', '{"enabled":true,"label":"50% LAUNCH OFFER","quizMrp":20,"quizPrice":10,"grandMrp":99,"grandPrice":49,"moduleMrp":599,"modulePrice":299,"allMrp":3999,"allPrice":1999,"couponEnabled":false,"couponCode":"","couponPercent":10,"couponApplies":"packs"}'::jsonb)
on conflict (key) do nothing;

-- IMPORTANT: ne admin email ikkada undali, lekapote Admin nundi save avadu.
-- Ne email marchi run cheyyi (already unte em kadu):
-- insert into public.pronittt_admins (email) values ('prof.venkateshravula@gmail.com')
-- on conflict (email) do nothing;
