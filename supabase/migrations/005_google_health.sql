create table if not exists public.google_health_tokens (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  refresh_token text not null,
  updated_at    timestamptz default now()
);

create table if not exists public.oauth_states (
  state      text primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

alter table public.google_health_tokens enable row level security;
alter table public.oauth_states enable row level security;

create policy "Users can insert own oauth state"
  on public.oauth_states for insert with check (auth.uid() = user_id);
