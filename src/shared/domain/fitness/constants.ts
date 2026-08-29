export const IDEAL_BMI = 22;

export const HEALTHY_BMI = { min: 18.5, max: 24.9 } as const;

export const KCAL_PER_KG = 7700;

export const DEFAULT_WEEKLY_RATE_KG = 0.5;

export const MAX_LOSS_RATE_PCT = 0.01;

export const MAX_GAIN_RATE_PCT = 0.005;

export const MIN_CALORIES = { male: 1500, female: 1200 } as const;

export const BASE_ACTIVITY_FACTOR = 1.2;

export const PROTEIN_G_PER_KG = 2;

export const FAT_CALORIE_SHARE = 0.25;

export const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 } as const;
