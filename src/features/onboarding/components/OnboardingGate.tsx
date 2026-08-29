import { useEffect, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useAuthStore } from '@/features/auth';
import { useProfileStore } from '../hooks/useProfile';

function FullScreen({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 3 }}>{children}</Box>
  );
}

/**
 * Loads the user's profile from the DB and gates the app:
 * onboarded users pass through, everyone else is sent to /onboarding.
 * The `onboarded` flag lives in Supabase — shown once, across every device.
 */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const userId = useAuthStore((s) => s.user?.id);
  const profile = useProfileStore((s) => s.profile);
  const status = useProfileStore((s) => s.status);
  const load = useProfileStore((s) => s.load);

  useEffect(() => {
    if (userId && status === 'idle') void load(userId);
  }, [userId, status, load]);

  if (status === 'idle' || status === 'loading') {
    return (
      <FullScreen>
        <CircularProgress />
      </FullScreen>
    );
  }

  if (status === 'error') {
    return (
      <FullScreen>
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <Typography color="text.secondary">Couldn't load your profile.</Typography>
          <Button onClick={() => userId && void load(userId)}>Retry</Button>
        </Stack>
      </FullScreen>
    );
  }

  if (!profile?.onboarded) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
