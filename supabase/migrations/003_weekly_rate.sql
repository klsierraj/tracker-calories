alter table public.profiles
  add column if not exists weekly_rate decimal not null default 0.5;
