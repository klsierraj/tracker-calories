interface ExerciseKcal {
  calories: number | null;
  source: string;
}

export interface BudgetBreakdown {
  base: number;
  neat: number;
  exercise: number;
  total: number;
}

export function computeBudget(
  base: number,
  activeKcal: number,
  exercises: ExerciseKcal[],
): BudgetBreakdown {
  const exercise = Math.round(exercises.reduce((sum, e) => sum + (e.calories ?? 0), 0));
  const syncedExercise = exercises
    .filter((e) => e.source === 'google_health')
    .reduce((sum, e) => sum + (e.calories ?? 0), 0);
  const neat = Math.max(0, Math.round(activeKcal - syncedExercise));
  return { base, neat, exercise, total: base + neat + exercise };
}
