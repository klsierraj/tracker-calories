import { useEffect } from 'react';
import { create } from 'zustand';
import type { Meal } from '@/shared/types/database.types';
import { mealService } from '../services/meal.service';
import { sumMeals, type MacroTotals } from '../domain/mealTotals';

type MealsStatus = 'idle' | 'loading' | 'ready' | 'error';

interface MealsState {
  meals: Meal[];
  date: string | null;
  status: MealsStatus;
  load: (userId: string, date: string) => Promise<void>;
  addMeal: (meal: Meal) => void;
  removeMeal: (id: string) => Promise<void>;
  reset: () => void;
}

export const useMealsStore = create<MealsState>((set, get) => ({
  meals: [],
  date: null,
  status: 'idle',
  load: async (userId: string, date: string) => {
    try {
      const meals = await mealService.listForDate(userId, date);
      set({ meals, date, status: 'ready' });
    } catch {
      set({ status: 'error' });
    }
  },
  addMeal: (meal: Meal) => set((state) => ({ meals: [meal, ...state.meals] })),
  removeMeal: async (id: string) => {
    const prev = get().meals;
    set({ meals: prev.filter((m) => m.id !== id) });
    try {
      await mealService.remove(id);
    } catch {
      // Rollback on failure.
      set({ meals: prev });
    }
  },
  reset: () => set({ meals: [], date: null, status: 'idle' }),
}));

interface DayMeals {
  meals: Meal[];
  consumed: MacroTotals;
}

export function useMeals(userId: string | undefined, date: string): DayMeals {
  const meals = useMealsStore((s) => s.meals);
  const load = useMealsStore((s) => s.load);

  useEffect(() => {
    if (userId) void load(userId, date);
  }, [userId, date, load]);

  return { meals, consumed: sumMeals(meals) };
}
