-- ============================================================
-- FitMe MVP — Initial Schema
-- ============================================================

-- 1. Profiles
create table if not exists public.profiles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  age         integer not null,
  weight      decimal not null,
  height      decimal,
  goal        text not null check (goal in ('lose', 'maintain', 'gain')),
  days_per_week integer not null check (days_per_week between 1 and 7),
  experience  text not null check (experience in ('beginner', 'intermediate', 'advanced')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now(),
  constraint profiles_user_id_unique unique (user_id)
);

-- 2. Workouts
create table if not exists public.workouts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  routine      jsonb not null,
  generated_at timestamptz default now()
);

-- 3. Workout Logs
create table if not exists public.workout_logs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  workout_id    uuid not null references public.workouts(id) on delete cascade,
  exercise_name text not null,
  completed     boolean default false,
  logged_at     timestamptz default now()
);

-- 4. Meals
create table if not exists public.meals (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  image_url           text,
  calories            decimal,
  protein             decimal,
  carbs               decimal,
  fat                 decimal,
  items               text[],
  leftovers_image_url text,
  actual_calories     decimal,
  actual_protein      decimal,
  actual_carbs        decimal,
  actual_fat          decimal,
  created_at          timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_logs enable row level security;
alter table public.meals enable row level security;

-- Profiles: users can only CRUD their own row
create policy "Users can view own profile"    on public.profiles for select using (auth.uid() = user_id);
create policy "Users can insert own profile"  on public.profiles for insert with check (auth.uid() = user_id);
create policy "Users can update own profile"  on public.profiles for update using (auth.uid() = user_id);
create policy "Users can delete own profile"  on public.profiles for delete using (auth.uid() = user_id);

-- Workouts
create policy "Users can view own workouts"   on public.workouts for select using (auth.uid() = user_id);
create policy "Users can insert own workouts" on public.workouts for insert with check (auth.uid() = user_id);
create policy "Users can update own workouts" on public.workouts for update using (auth.uid() = user_id);
create policy "Users can delete own workouts" on public.workouts for delete using (auth.uid() = user_id);

-- Workout Logs
create policy "Users can view own logs"       on public.workout_logs for select using (auth.uid() = user_id);
create policy "Users can insert own logs"     on public.workout_logs for insert with check (auth.uid() = user_id);
create policy "Users can update own logs"     on public.workout_logs for update using (auth.uid() = user_id);
create policy "Users can delete own logs"     on public.workout_logs for delete using (auth.uid() = user_id);

-- Meals
create policy "Users can view own meals"      on public.meals for select using (auth.uid() = user_id);
create policy "Users can insert own meals"    on public.meals for insert with check (auth.uid() = user_id);
create policy "Users can update own meals"    on public.meals for update using (auth.uid() = user_id);
create policy "Users can delete own meals"    on public.meals for delete using (auth.uid() = user_id);

-- ============================================================
-- Auto-update updated_at on profiles
-- ============================================================

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();

-- ============================================================
-- Indexes
-- ============================================================

create index if not exists idx_profiles_user_id     on public.profiles(user_id);
create index if not exists idx_workouts_user_id     on public.workouts(user_id);
create index if not exists idx_workout_logs_user_id on public.workout_logs(user_id);
create index if not exists idx_workout_logs_workout on public.workout_logs(workout_id);
create index if not exists idx_meals_user_id        on public.meals(user_id);
