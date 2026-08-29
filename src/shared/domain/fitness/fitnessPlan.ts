import {
  bmi as calcBmi,
  bmiCategory,
  idealWeight,
  healthyWeightRange,
  nearestHealthyWeight,
  basalMetabolicRate,
  type BmiCategory,
  type Goal,
  type Sex,
} from './bodyMetrics';
import { restingMaintenance, dailyCalorieDelta, macroTargets, type MacroTargets } from './nutrition';
import { calorieFloor, maxSafeWeeklyRate } from './paceSafety';
import { DEFAULT_WEEKLY_RATE_KG } from './constants';

export interface FitnessInput {
  sex: Sex | null;
  age: number | null;
  weightKg: number | null;
  heightCm: number | null;
  goal: Goal | null;
  daysPerWeek: number | null;
  targetWeightKg?: number | null;
  weeklyRateKg?: number | null;
}

export interface FitnessPlan {
  bmi: number;
  bmiCategory: BmiCategory;
  currentWeight: number;
  idealWeight: number;
  healthyRange: { min: number; max: number };
  targetWeight: number;
  weightDelta: number;
  direction: Goal;
  weeklyRate: number;
  maxWeeklyRate: number;
  weeksToGoal: number;
  maintenanceCalories: number;
  dailyCalorieChange: number;
  bmr: number;
  macros: MacroTargets;
}

export function hasCompleteMetrics(input: FitnessInput): boolean {
  return (
    input.sex != null &&
    input.age != null &&
    input.weightKg != null &&
    input.heightCm != null &&
    input.goal != null &&
    input.daysPerWeek != null
  );
}

export function buildFitnessPlan(input: FitnessInput): FitnessPlan | null {
  if (!hasCompleteMetrics(input)) return null;

  const sex = input.sex as Sex;
  const age = input.age as number;
  const weightKg = input.weightKg as number;
  const heightCm = input.heightCm as number;
  const goal = input.goal as Goal;

  const bmiValue = calcBmi(weightKg, heightCm);
  const range = healthyWeightRange(heightCm);
  const targetWeight = goal === 'maintain' ? weightKg : input.targetWeightKg ?? nearestHealthyWeight(heightCm, weightKg);

  const bmr = basalMetabolicRate({ sex, weightKg, heightCm, age });
  const maintenance = restingMaintenance(bmr);
  const floor = calorieFloor(sex);
  const maxRate = maxSafeWeeklyRate({ goal, weightKg, maintenance, floor });

  const requestedRate = input.weeklyRateKg ?? DEFAULT_WEEKLY_RATE_KG;
  const effectiveRate = goal === 'maintain' ? 0 : Math.min(requestedRate, maxRate);
  const dailyChange = dailyCalorieDelta(effectiveRate);
  const calories =
    goal === 'lose' ? maintenance - dailyChange : goal === 'gain' ? maintenance + dailyChange : maintenance;

  const weightDelta = round1(Math.abs(weightKg - targetWeight));

  return {
    bmi: round1(bmiValue),
    bmiCategory: bmiCategory(bmiValue),
    currentWeight: round1(weightKg),
    idealWeight: round1(idealWeight(heightCm)),
    healthyRange: { min: round1(range.min), max: round1(range.max) },
    targetWeight: round1(targetWeight),
    weightDelta,
    direction: goal,
    weeklyRate: round2(effectiveRate),
    maxWeeklyRate: round2(maxRate),
    weeksToGoal: effectiveRate > 0 ? Math.ceil(weightDelta / effectiveRate) : 0,
    maintenanceCalories: Math.round(maintenance),
    dailyCalorieChange: Math.round(dailyChange),
    bmr: Math.round(bmr),
    macros: macroTargets(calories, weightKg),
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
