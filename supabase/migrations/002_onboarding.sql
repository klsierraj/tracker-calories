-- ============================================================
-- FitMe MVP — Onboarding + body/nutrition metrics
-- Make profile data optional (users can SKIP onboarding), track whether a
-- user has finished onboarding, and capture sex + target weight so the app
-- can compute ideal weight and daily macros.
-- ============================================================

-- 1. Allow profile fields to be empty (skip / partial onboarding).
alter table public.profiles alter column age          drop not null;
alter table public.profiles alter column weight       drop not null;
alter table public.profiles alter column goal         drop not null;
alter table public.profiles alter column days_per_week drop not null;
alter table public.profiles alter column experience   drop not null;

-- 2. Onboarding completion flag (source of truth — shown once, cross-device).
alter table public.profiles
  add column if not exists onboarded boolean not null default false;

-- 3. Sex (for BMR / calorie math) and target weight (kg; null = use ideal BMI weight).
alter table public.profiles
  add column if not exists sex text check (sex in ('male', 'female'));

alter table public.profiles
  add column if not exists target_weight decimal;

-- NOTE: existing CHECK constraints still hold because a CHECK passes when its
-- expression is NULL (goal/days_per_week/experience can now be null).
