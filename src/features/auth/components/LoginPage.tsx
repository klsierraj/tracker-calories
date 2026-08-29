import { useState, type FormEvent } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import { AppButton, AppCard, AppLayout, ThemeToggle } from '@/shared/components';
import { useAuthStore } from '../hooks/useAuth';

type Mode = 'signIn' | 'signUp';

export function LoginPage() {
  // Dev-only prefill for fast local sign-in (values from .env.local, never in prod).
  const devEmail = import.meta.env.DEV ? (import.meta.env.VITE_DEV_EMAIL ?? '') : '';
  const devPassword = import.meta.env.DEV ? (import.meta.env.VITE_DEV_PASSWORD ?? '') : '';

  const [mode, setMode] = useState<Mode>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(devEmail);
  const [password, setPassword] = useState(devPassword);

  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const notice = useAuthStore((s) => s.notice);
  const clearError = useAuthStore((s) => s.clearError);

  const isSignUp = mode === 'signUp';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSignUp) void signUp({ name, email, password });
    else void signIn({ email, password });
  };

  const switchMode = () => {
    clearError();
    setMode((m) => (m === 'signIn' ? 'signUp' : 'signIn'));
  };

  return (
    <AppLayout
      maxWidth="xs"
      header={
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2 }}>
          <ThemeToggle />
        </Box>
      }
    >
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Stack spacing={1} sx={{ mb: 3, textAlign: 'center' }}>
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.15em' }}>
            FitMe
          </Typography>
          <Typography variant="h4" component="h1">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isSignUp ? 'Start your fitness journey in seconds' : 'Sign in to continue'}
          </Typography>
        </Stack>

        <AppCard>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.5}>
              {error && (
                <Alert severity="error" onClose={clearError}>
                  {error}
                </Alert>
              )}
              {notice && (
                <Alert severity="success" onClose={clearError}>
                  {notice}
                </Alert>
              )}
              {isSignUp && (
                <TextField
                  label="Full name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              )}
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                helperText={isSignUp ? 'At least 6 characters' : undefined}
              />
              <AppButton type="submit" size="large" fullWidth disabled={loading}>
                {loading ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
              </AppButton>
            </Stack>
          </Box>
        </AppCard>

        <Divider sx={{ my: 3 }} />

        <Stack spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            {isSignUp ? 'Already have an account?' : "Don't have an account yet?"}
          </Typography>
          <AppButton
            variant="outlined"
            color="inherit"
            fullWidth
            onClick={switchMode}
            sx={{ borderColor: 'divider' }}
          >
            {isSignUp ? 'Sign in instead' : 'Create a free account'}
          </AppButton>
        </Stack>
      </Box>
    </AppLayout>
  );
}
