-- Pro-NITTT V8.9.18: save learner NITTT Registration ID for sample certificate preview
alter table public.profiles add column if not exists nittt_id text;
