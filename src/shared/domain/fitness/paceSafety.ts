import { KCAL_PER_KG, MAX_LOSS_RATE_PCT, MAX_GAIN_RATE_PCT, MIN_CALORIES } from './constants';
import type { Goal, Sex } from './bodyMetrics';

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calorieFloor(sex: Sex): number {
  return MIN_CALORIES[sex];
}

export function maxSafeWeeklyRate(params: {
  goal: Goal;
  weightKg: number;
  maintenance: number;
  floor: number;
}): number {
  const { goal, weightKg, maintenance, floor } = params;
  if (goal === 'gain') return round2(weightKg * MAX_GAIN_RATE_PCT);
  if (goal === 'lose') {
    const byBodyweight = weightKg * MAX_LOSS_RATE_PCT;
    const byFloor = ((maintenance - floor) * 7) / KCAL_PER_KG;
    return round2(Math.max(0, Math.min(byBodyweight, byFloor)));
  }
  return 0;
}
