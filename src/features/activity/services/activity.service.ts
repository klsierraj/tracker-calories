import { supabase } from '@/lib/supabase';
import type { Activity, ExerciseSession } from '@/shared/types/database.types';

function todayIso(): string {
  return new Date().toLocaleDateString('en-CA');
}

export interface TodayActivity {
  summary: Activity | null;
  exercises: ExerciseSession[];
}

export const activityService = {
  async getForDate(userId: string, date: string): Promise<TodayActivity> {
    const [summaryRes, exercisesRes] = await Promise.all([
      supabase.from('activity').select('*').eq('user_id', userId).eq('date', date).maybeSingle(),
      supabase
        .from('exercise_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .order('started_at', { ascending: false }),
    ]);
    if (summaryRes.error) throw summaryRes.error;
    if (exercisesRes.error) throw exercisesRes.error;
    return { summary: summaryRes.data, exercises: exercisesRes.data ?? [] };
  },

  async logExercise(
    userId: string,
    session: { type: string; durationMin: number; calories: number },
  ): Promise<ExerciseSession> {
    const { data: exercise, error } = await supabase
      .from('exercise_sessions')
      .insert({
        user_id: userId,
        date: todayIso(),
        type: session.type,
        duration_min: session.durationMin,
        calories: session.calories,
        source: 'manual',
      })
      .select()
      .single();
    if (error) throw error;
    return exercise;
  },
};
