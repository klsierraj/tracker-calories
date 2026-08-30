-- ============================================================
-- FitMe MVP — Meal Types
-- ============================================================

alter table public.meals 
  add column if not exists meal_type text not null default 'snack' 
  check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack'));
