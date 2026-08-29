import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/features/auth';
import {
  buildFitnessPlan,
  nearestHealthyWeight,
  type FitnessInput,
  type Goal,
} from '@/shared/domain/fitness';
import { onboardingService } from '../services/onboarding.service';
import {
  onboardingSchema,
  STEP_FIELDS,
  toKg,
  fromKg,
  type OnboardingData,
  type OnboardingForm,
  type WeightUnit,
} from '../domain/onboarding.schema';
import { useProfileStore } from './useProfile';

const TARGET_STEP_INDEX = 3;

const DEFAULTS: OnboardingForm = {
  goal: undefined as unknown as OnboardingForm['goal'],
  sex: undefined as unknown as OnboardingForm['sex'],
  age: '' as unknown as OnboardingForm['age'],
  height: '' as unknown as OnboardingForm['height'],
  weightUnit: 'kg',
  weight: '' as unknown as OnboardingForm['weight'],
  daysPerWeek: 3,
  experience: undefined as unknown as OnboardingForm['experience'],
  targetWeight: undefined,
  weeklyRate: 0.5,
};

const round1 = (n: number) => Math.round(n * 10) / 10;

export interface TargetViewModel {
  goal: Goal | undefined;
  unit: WeightUnit;
  bmi: number | null;
  healthyRange: { min: number; max: number } | null;
  suggested: number | null;
  delta: { severity: 'success' | 'info'; text: string } | null;
  weeksToGoal: number | null;
  maintenanceCalories: number | null;
  targetCalories: number | null;
  maxRate: number | null;
  isRateUnsafe: boolean;
}

export function useOnboarding(onDone: () => void) {
  const userId = useAuthStore((s) => s.user?.id);
  const setProfile = useProfileStore((s) => s.setProfile);

  const form = useForm<OnboardingForm, unknown, OnboardingData>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: DEFAULTS,
    mode: 'onTouched',
  });

  const [activeStep, setActiveStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = STEP_FIELDS.length;
  const isLastStep = activeStep === totalSteps - 1;

  const target = useTargetViewModel(form);

  useEffect(() => {
    const isCut = target.goal === 'lose' || target.goal === 'gain';
    if (activeStep === TARGET_STEP_INDEX && isCut && target.suggested != null && !form.getValues('targetWeight')) {
      form.setValue('targetWeight', target.suggested as never);
    }
  }, [activeStep, target.goal, target.suggested, form]);

  const back = () => setActiveStep((step) => Math.max(0, step - 1));

  const next = async () => {
    const valid = await form.trigger(STEP_FIELDS[activeStep] as (keyof OnboardingForm)[]);
    if (!valid) return;
    if (isLastStep) {
      await form.handleSubmit(complete)();
      return;
    }
    setActiveStep((step) => step + 1);
  };

  const complete = async (data: OnboardingData) => {
    if (!userId) return;
    setSubmitting(true);
    setError(null);
    try {
      const profile = await onboardingService.complete(userId, data);
      setProfile(profile);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile');
      setSubmitting(false);
    }
  };

  const skip = async () => {
    if (!userId) return;
    setSubmitting(true);
    setError(null);
    try {
      const profile = await onboardingService.skip(userId);
      setProfile(profile);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not skip onboarding');
      setSubmitting(false);
    }
  };

  return { form, activeStep, totalSteps, isLastStep, next, back, skip, submitting, error, target };
}

function useTargetViewModel(form: ReturnType<typeof useForm<OnboardingForm, unknown, OnboardingData>>): TargetViewModel {
  const goal = form.watch('goal');
  const unit = form.watch('weightUnit');
  const heightCm = Number(form.watch('height'));
  const currentInput = Number(form.watch('weight'));
  const targetInput = Number(form.watch('targetWeight'));
  const requestedRate = Number(form.watch('weeklyRate'));
  const sex = form.watch('sex');
  const age = Number(form.watch('age'));
  const daysPerWeek = Number(form.watch('daysPerWeek'));

  const currentKg = currentInput > 0 ? toKg(currentInput, unit) : 0;
  const hasBody = heightCm > 0 && currentKg > 0;
  if (!hasBody) {
    return emptyTarget(unit, goal);
  }

  const input: FitnessInput = {
    sex: sex ?? null,
    age: age > 0 ? age : null,
    weightKg: currentKg,
    heightCm,
    goal: goal ?? null,
    daysPerWeek: daysPerWeek > 0 ? daysPerWeek : null,
    targetWeightKg: targetInput > 0 ? toKg(targetInput, unit) : null,
    weeklyRateKg: requestedRate > 0 ? requestedRate : null,
  };
  const plan = buildFitnessPlan(input);
  const suggested = round1(fromKg(nearestHealthyWeight(heightCm, currentKg), unit));

  if (!plan) {
    return { ...emptyTarget(unit, goal), suggested };
  }

  const maxRate = plan.maxWeeklyRate;
  return {
    goal,
    unit,
    bmi: plan.bmi,
    healthyRange: plan.healthyRange,
    suggested,
    delta: buildDeltaMessage(goal, round1(fromKg(plan.weightDelta, unit)), unit),
    weeksToGoal: plan.weeksToGoal > 0 ? plan.weeksToGoal : null,
    maintenanceCalories: plan.maintenanceCalories,
    targetCalories: plan.macros.calories,
    maxRate,
    isRateUnsafe: goal !== 'maintain' && maxRate > 0 && requestedRate > maxRate,
  };
}

function emptyTarget(unit: WeightUnit, goal: Goal | undefined): TargetViewModel {
  return {
    goal,
    unit,
    bmi: null,
    healthyRange: null,
    suggested: null,
    delta: null,
    weeksToGoal: null,
    maintenanceCalories: null,
    targetCalories: null,
    maxRate: null,
    isRateUnsafe: false,
  };
}

function buildDeltaMessage(
  goal: Goal | undefined,
  deltaInUnit: number,
  unit: WeightUnit,
): TargetViewModel['delta'] {
  if (goal === 'lose') return { severity: 'info', text: `${deltaInUnit} ${unit} to lose to reach your goal` };
  if (goal === 'gain') return { severity: 'info', text: `${deltaInUnit} ${unit} to gain to reach your goal` };
  return null;
}
