import { useEffect } from 'react';
import { create } from 'zustand';
import { authService } from '../services/auth.service';
import type { AuthStore, LoginCredentials, SignUpCredentials } from '../domain/auth.types';

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  session: null,
  loading: true,
  error: null,
  notice: null,

  signIn: async (credentials: LoginCredentials) => {
    set({ loading: true, error: null, notice: null });
    try {
      const { session, user } = await authService.signIn(credentials);
      set({ session, user, loading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign in failed';
      set({ error: message, loading: false });
    }
  },

  signUp: async (credentials: SignUpCredentials) => {
    set({ loading: true, error: null, notice: null });
    try {
      const { session, user } = await authService.signUp(credentials);
      if (session) {
        // Confirmations disabled: user is signed in immediately.
        set({ session, user, loading: false });
      } else {
        // Confirmations enabled: no session yet, prompt to check email.
        set({
          user,
          loading: false,
          notice: 'We sent a confirmation link to your email. Confirm it, then sign in.',
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign up failed';
      set({ error: message, loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true, error: null, notice: null });
    try {
      await authService.signOut();
      set({ user: null, session: null, loading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign out failed';
      set({ error: message, loading: false });
    }
  },

  clearError: () => set({ error: null, notice: null }),
}));

/**
 * Hook to initialize the auth listener. Call once at app root.
 * Subscribes to Supabase onAuthStateChange and syncs the Zustand store.
 */
export function useAuthListener(): void {
  useEffect(() => {
    const { data: { subscription } } = authService.onAuthStateChange(async (_event, session) => {
      useAuthStore.setState({
        session,
        user: session?.user ?? null,
        loading: false,
      });
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);
}
