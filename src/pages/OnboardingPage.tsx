import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuthStore } from '@/features/auth';
import { OnboardingWizard, useProfileStore, profileToFitnessInput } from '@/features/onboarding';
import { hasCompleteMetrics } from '@/shared/domain/fitness';

export function OnboardingPage() {
  const navigate = useNavigate();
  const userId = useAuthStore((s) => s.user?.id);
  const profile = useProfileStore((s) => s.profile);
  const status = useProfileStore((s) => s.status);
  const load = useProfileStore((s) => s.load);

  useEffect(() => {
    if (userId && status === 'idle') void load(userId);
  }, [userId, status, load]);

  if (status === 'idle' || status === 'loading') {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Onboarded AND has all metrics → never show the wizard again.
  // (An onboarded user missing newer fields can still complete them here.)
  if (profile?.onboarded && hasCompleteMetrics(profileToFitnessInput(profile))) {
    return <Navigate to="/" replace />;
  }

  return <OnboardingWizard onDone={() => navigate('/', { replace: true })} />;
}
