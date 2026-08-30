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

export function adjustMacrosForBudget(
  baseMacros: { protein: number; carbs: number; fat: number },
  extraKcal: number
) {
  if (extraKcal <= 0) return baseMacros;

  const baseEnergyKcal = baseMacros.carbs * 4 + baseMacros.fat * 9;
  
  const carbRatio = baseEnergyKcal > 0 ? (baseMacros.carbs * 4) / baseEnergyKcal : 0.6;
  const fatRatio = baseEnergyKcal > 0 ? (baseMacros.fat * 9) / baseEnergyKcal : 0.4;

  const extraCarbs = (extraKcal * carbRatio) / 4;
  const extraFat = (extraKcal * fatRatio) / 9;

  return {
    protein: baseMacros.protein,
    carbs: Math.round(baseMacros.carbs + extraCarbs),
    fat: Math.round(baseMacros.fat + extraFat),
  };
}
