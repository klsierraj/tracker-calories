import { supabase } from '@/lib/supabase';
import type { Meal } from '@/shared/types/database.types';
import { dayRangeIso } from '@/shared/utils';
import type { MealAnalysis } from '../domain/meal.schema';

export const mealService = {
  async listForDate(userId: string, date: string): Promise<Meal[]> {
    const { start, end } = dayRangeIso(date);
    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', start)
      .lt('created_at', end)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async create(userId: string, analysis: MealAnalysis, mealType: Meal['meal_type']): Promise<Meal> {
    const { data, error } = await supabase
      .from('meals')
      .insert({
        user_id: userId,
        calories: analysis.calories,
        protein: analysis.protein,
        carbs: analysis.carbs,
        fat: analysis.fat,
        items: analysis.items,
        meal_type: mealType,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('meals').delete().eq('id', id);
    if (error) throw error;
  },
};
