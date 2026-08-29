import { IDEAL_BMI, HEALTHY_BMI } from './constants';

export type Sex = 'male' | 'female';
export type Goal = 'lose' | 'maintain' | 'gain';
export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function bmiCategory(value: number): BmiCategory {
  if (value < HEALTHY_BMI.min) return 'underweight';
  if (value <= HEALTHY_BMI.max) return 'normal';
  if (value < 30) return 'overweight';
  return 'obese';
}

export function idealWeight(heightCm: number, targetBmi: number = IDEAL_BMI): number {
  const m = heightCm / 100;
  return targetBmi * m * m;
}

export function healthyWeightRange(heightCm: number): { min: number; max: number } {
  const m = heightCm / 100;
  return { min: HEALTHY_BMI.min * m * m, max: HEALTHY_BMI.max * m * m };
}

export function nearestHealthyWeight(heightCm: number, currentKg: number): number {
  const { min, max } = healthyWeightRange(heightCm);
  if (currentKg > max) return max;
  if (currentKg < min) return min;
  return currentKg;
}

export function basalMetabolicRate(input: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
}): number {
  const { sex, weightKg, heightCm, age } = input;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return base + (sex === 'male' ? 5 : -161);
}
