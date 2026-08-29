create table if not exists public.activity (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  date               date not null,
  steps              integer not null default 0,
  active_kcal        integer not null default 0,
  resting_heart_rate integer,
  avg_heart_rate     integer,
  source             text not null default 'manual',
  updated_at         timestamptz default now(),
  constraint activity_user_date_unique unique (user_id, date)
);

create table if not exists public.exercise_sessions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  date           date not null,
  type           text,
  started_at     timestamptz,
  duration_min   integer,
  calories       integer,
  avg_heart_rate integer,
  source         text not null default 'google_health',
  external_id    text,
  created_at     timestamptz default now(),
  constraint exercise_sessions_external_unique unique (user_id, external_id)
);

alter table public.activity enable row level security;
alter table public.exercise_sessions enable row level security;

create policy "Users can view own activity"   on public.activity for select using (auth.uid() = user_id);
create policy "Users can insert own activity" on public.activity for insert with check (auth.uid() = user_id);
create policy "Users can update own activity" on public.activity for update using (auth.uid() = user_id);
create policy "Users can delete own activity" on public.activity for delete using (auth.uid() = user_id);

create policy "Users can view own exercises"   on public.exercise_sessions for select using (auth.uid() = user_id);
create policy "Users can insert own exercises" on public.exercise_sessions for insert with check (auth.uid() = user_id);
create policy "Users can update own exercises" on public.exercise_sessions for update using (auth.uid() = user_id);
create policy "Users can delete own exercises" on public.exercise_sessions for delete using (auth.uid() = user_id);

create index if not exists idx_activity_user_date on public.activity(user_id, date);
create index if not exists idx_exercise_user_date on public.exercise_sessions(user_id, date);
