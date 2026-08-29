import type { Profile } from '@/shared/types/database.types';
import type { FitnessInput } from '@/shared/domain/fitness';

export function profileToFitnessInput(profile: Profile | null): FitnessInput {
  return {
    sex: profile?.sex ?? null,
    age: profile?.age ?? null,
    weightKg: profile?.weight ?? null,
    heightCm: profile?.height ?? null,
    goal: profile?.goal ?? null,
    daysPerWeek: profile?.days_per_week ?? null,
    targetWeightKg: profile?.target_weight ?? null,
    weeklyRateKg: profile?.weekly_rate ?? null,
  };
}
