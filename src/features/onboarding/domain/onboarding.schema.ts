import { z } from 'zod';
import { nearestHealthyWeight } from '@/shared/domain/fitness';

export const GOALS = [
  { value: 'lose', label: 'Lose weight', emoji: '🔥' },
  { value: 'maintain', label: 'Stay fit', emoji: '⚖️' },
  { value: 'gain', label: 'Build muscle', emoji: '💪' },
] as const;

export const SEXES = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
] as const;

export const EXPERIENCE_LEVELS = [
  { value: 'beginner', label: 'Beginner', hint: 'New to training' },
  { value: 'intermediate', label: 'Intermediate', hint: 'Train regularly' },
  { value: 'advanced', label: 'Advanced', hint: 'Years of experience' },
] as const;

export const WEIGHT_UNITS = ['kg', 'lb'] as const;
export type WeightUnit = (typeof WEIGHT_UNITS)[number];

export const PACES = [
  { value: 0.25, label: 'Relaxed', hint: '0.25 kg / week' },
  { value: 0.5, label: 'Steady', hint: '0.5 kg / week' },
  { value: 0.75, label: 'Aggressive', hint: '0.75 kg / week' },
] as const;

export const LB_TO_KG = 0.453592;
export const KG_TO_LB = 1 / LB_TO_KG;

export const toKg = (value: number, unit: WeightUnit) => (unit === 'lb' ? value * LB_TO_KG : value);
export const fromKg = (kg: number, unit: WeightUnit) => (unit === 'lb' ? kg * KG_TO_LB : kg);

export const onboardingSchema = z.object({
  goal: z.enum(['lose', 'maintain', 'gain'], { message: 'Pick a goal' }),
  sex: z.enum(['male', 'female'], { message: 'Pick one' }),
  age: z.coerce
    .number({ message: 'Enter your age' })
    .int('Whole numbers only')
    .min(13, 'Must be at least 13')
    .max(100, 'Must be 100 or under'),
  height: z.coerce
    .number({ message: 'Enter your height' })
    .positive('Must be greater than 0')
    .max(260, 'That seems too high'),
  weightUnit: z.enum(WEIGHT_UNITS),
  weight: z.coerce
    .number({ message: 'Enter your weight' })
    .positive('Must be greater than 0')
    .max(500, 'That seems too high'),
  daysPerWeek: z.coerce.number().int().min(1).max(7),
  experience: z.enum(['beginner', 'intermediate', 'advanced'], { message: 'Pick your level' }),
  targetWeight: z.coerce
    .number()
    .positive('Must be greater than 0')
    .max(500, 'That seems too high')
    .optional(),
  weeklyRate: z.coerce.number().positive().max(1.5),
}).superRefine((data, ctx) => {
  if (data.goal === 'maintain' || data.targetWeight == null) return;
  const current = toKg(data.weight, data.weightUnit);
  const target = toKg(data.targetWeight, data.weightUnit);
  if (data.goal === 'lose' && target >= current) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['targetWeight'], message: 'Goal weight must be below your current weight' });
  }
  if (data.goal === 'gain' && target <= current) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['targetWeight'], message: 'Goal weight must be above your current weight' });
  }
});

export type OnboardingForm = z.input<typeof onboardingSchema>;
export type OnboardingData = z.output<typeof onboardingSchema>;

export const STEP_FIELDS: readonly (readonly (keyof OnboardingForm)[])[] = [
  ['goal'],
  ['sex', 'age', 'height', 'weight', 'weightUnit'],
  ['daysPerWeek', 'experience'],
  ['targetWeight', 'weeklyRate'],
] as const;

export function toProfileFields(data: OnboardingData) {
  const weightKg = toKg(data.weight, data.weightUnit);
  const targetKg =
    data.goal === 'maintain'
      ? weightKg
      : data.targetWeight != null
        ? toKg(data.targetWeight, data.weightUnit)
        : nearestHealthyWeight(data.height, weightKg);
  return {
    goal: data.goal,
    sex: data.sex,
    age: data.age,
    height: data.height,
    weight: round1(weightKg),
    target_weight: round1(targetKg),
    weekly_rate: data.weeklyRate,
    days_per_week: data.daysPerWeek,
    experience: data.experience,
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;
