import {
  BASE_ACTIVITY_FACTOR,
  KCAL_PER_KG,
  PROTEIN_G_PER_KG,
  FAT_CALORIE_SHARE,
  KCAL_PER_GRAM,
} from './constants';

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function restingMaintenance(bmr: number): number {
  return bmr * BASE_ACTIVITY_FACTOR;
}

export function dailyCalorieDelta(weeklyRateKg: number): number {
  return (weeklyRateKg * KCAL_PER_KG) / 7;
}

export function macroTargets(calories: number, weightKg: number): MacroTargets {
  const proteinG = PROTEIN_G_PER_KG * weightKg;
  const proteinCal = proteinG * KCAL_PER_GRAM.protein;

  const fatCal = calories * FAT_CALORIE_SHARE;
  const fatG = fatCal / KCAL_PER_GRAM.fat;

  const carbsCal = Math.max(0, calories - proteinCal - fatCal);
  const carbsG = carbsCal / KCAL_PER_GRAM.carbs;

  return {
    calories: Math.round(calories),
    protein: Math.round(proteinG),
    carbs: Math.round(carbsG),
    fat: Math.round(fatG),
  };
}
