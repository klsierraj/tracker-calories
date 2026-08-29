alter table public.activity
  add column if not exists total_kcal integer not null default 0;
