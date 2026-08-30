import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { AuthGuard, useAuthListener, useAuthStore } from '@/features/auth';
import { OnboardingGate, useProfileStore } from '@/features/onboarding';
import { useMealsStore } from '@/features/nutrition';
import { useActivityStore } from '@/features/activity';

const LoginPage = lazy(() =>
  import('@/features/auth/components/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const OnboardingPage = lazy(() =>
  import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);

function PageLoader() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100dvh' }}>
      <CircularProgress aria-label="Loading" />
    </Box>
  );
}

function LoginRoute() {
  // If already authenticated, keep users out of the login screen.
  const session = useAuthStore((s) => s.session);
  return session ? <Navigate to="/" replace /> : <LoginPage />;
}

function App() {
  // Subscribe once to Supabase auth changes and hydrate the store.
  useAuthListener();

  // Clear the cached profile on sign-out so the next user reloads their own.
  const userId = useAuthStore((s) => s.user?.id);
  const resetProfile = useProfileStore((s) => s.reset);
  const resetMeals = useMealsStore((s) => s.reset);
  const resetActivity = useActivityStore((s) => s.reset);
  useEffect(() => {
    if (!userId) {
      resetProfile();
      resetMeals();
      resetActivity();
    }
  }, [userId, resetProfile, resetMeals, resetActivity]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route
          path="/onboarding"
          element={
            <AuthGuard>
              <OnboardingPage />
            </AuthGuard>
          }
        />
        <Route
          path="/profile"
          element={
            <AuthGuard>
              <ProfilePage />
            </AuthGuard>
          }
        />
        <Route
          path="/"
          element={
            <AuthGuard>
              <OnboardingGate>
                <HomePage />
              </OnboardingGate>
            </AuthGuard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
