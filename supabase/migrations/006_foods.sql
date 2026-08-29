create table if not exists public.foods (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  external_id  text not null,
  source       text not null default 'fatsecret',
  name         text not null,
  brand        text,
  serving_desc text,
  calories     numeric,
  protein      numeric,
  carbs        numeric,
  fat          numeric,
  last_used    timestamptz default now(),
  created_at   timestamptz default now(),
  constraint foods_user_external_serving_unique unique (user_id, external_id, serving_desc)
);

alter table public.foods enable row level security;

create policy "Users can view own foods"   on public.foods for select using (auth.uid() = user_id);
create policy "Users can insert own foods" on public.foods for insert with check (auth.uid() = user_id);
create policy "Users can update own foods" on public.foods for update using (auth.uid() = user_id);
create policy "Users can delete own foods" on public.foods for delete using (auth.uid() = user_id);

create index if not exists idx_foods_user_last_used on public.foods(user_id, last_used desc);
