import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthGuard, LoginPage, useAuthListener, useAuthStore } from '@/features/auth';
import { OnboardingGate, useProfileStore } from '@/features/onboarding';
import { useMealsStore } from '@/features/nutrition';
import { useActivityStore } from '@/features/activity';
import { HomePage } from '@/pages/HomePage';
import { OnboardingPage } from '@/pages/OnboardingPage';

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
  );
}

export default App;
