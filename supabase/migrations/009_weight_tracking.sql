-- ============================================================
-- FitMe MVP — Weight Tracking
-- ============================================================

create table public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  weight decimal not null,
  date date not null default current_date,
  created_at timestamptz not null default now(),
  constraint weight_logs_user_date_unique unique (user_id, date)
);

alter table public.weight_logs enable row level security;

create policy "Users can view their own weight logs"
  on public.weight_logs for select
  using (auth.uid() = user_id);

create policy "Users can insert their own weight logs"
  on public.weight_logs for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own weight logs"
  on public.weight_logs for update
  using (auth.uid() = user_id);

create policy "Users can delete their own weight logs"
  on public.weight_logs for delete
  using (auth.uid() = user_id);

-- Create a trigger function to sync weight logs when profiles.weight is updated
create or replace function public.sync_profile_weight_to_logs()
returns trigger as $$
begin
  -- Only log if weight actually changed and is not null
  if new.weight is not null and (old.weight is null or new.weight != old.weight) then
    insert into public.weight_logs (user_id, weight, date)
    values (new.user_id, new.weight, current_date)
    on conflict (user_id, date)
    do update set 
      weight = excluded.weight,
      created_at = now();
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger tr_sync_profile_weight_to_logs
  after update of weight on public.profiles
  for each row
  execute function public.sync_profile_weight_to_logs();

-- Seed initial weights for existing users
insert into public.weight_logs (user_id, weight, date)
select user_id, weight, current_date 
from public.profiles 
where weight is not null
on conflict (user_id, date) do nothing;
