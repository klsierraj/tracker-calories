import { useEffect } from 'react';
import { create } from 'zustand';
import type { Activity, ExerciseSession } from '@/shared/types/database.types';
import { activityService } from '../services/activity.service';

type ActivityStatus = 'idle' | 'loading' | 'ready' | 'error';

interface ActivityState {
  summary: Activity | null;
  exercises: ExerciseSession[];
  date: string | null;
  status: ActivityStatus;
  load: (userId: string, date: string) => Promise<void>;
  logExercise: (
    userId: string,
    session: { type: string; durationMin: number; calories: number },
  ) => Promise<void>;
  reset: () => void;
}

export const useActivityStore = create<ActivityState>((set) => ({
  summary: null,
  exercises: [],
  date: null,
  status: 'idle',
  load: async (userId: string, date: string) => {
    try {
      const { summary, exercises } = await activityService.getForDate(userId, date);
      set({ summary, exercises, date, status: 'ready' });
    } catch {
      set({ status: 'error' });
    }
  },
  logExercise: async (userId, session) => {
    const exercise = await activityService.logExercise(userId, session);
    set((state) => ({ exercises: [exercise, ...state.exercises] }));
  },
  reset: () => set({ summary: null, exercises: [], date: null, status: 'idle' }),
}));

interface DayActivity {
  activeKcal: number;
  totalKcal: number;
  steps: number;
  restingHeartRate: number | null;
  exercises: ExerciseSession[];
}

export function useActivity(userId: string | undefined, date: string): DayActivity {
  const summary = useActivityStore((s) => s.summary);
  const exercises = useActivityStore((s) => s.exercises);
  const load = useActivityStore((s) => s.load);

  useEffect(() => {
    if (userId) void load(userId, date);
  }, [userId, date, load]);

  return {
    activeKcal: summary?.active_kcal ?? 0,
    totalKcal: summary?.total_kcal ?? 0,
    steps: summary?.steps ?? 0,
    restingHeartRate: summary?.resting_heart_rate ?? null,
    exercises,
  };
}
