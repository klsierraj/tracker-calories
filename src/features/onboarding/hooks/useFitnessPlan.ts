import { buildFitnessPlan, type FitnessPlan } from '@/shared/domain/fitness';
import { profileToFitnessInput } from '../domain/profileMetrics';
import { useProfileStore } from './useProfile';

export function useFitnessPlan(): FitnessPlan | null {
  const profile = useProfileStore((s) => s.profile);
  return buildFitnessPlan(profileToFitnessInput(profile));
}
