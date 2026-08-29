import { create } from 'zustand';
import type { Profile } from '@/shared/types/database.types';
import { onboardingService } from '../services/onboarding.service';

type ProfileStatus = 'idle' | 'loading' | 'ready' | 'error';

interface ProfileState {
  profile: Profile | null;
  status: ProfileStatus;
  error: string | null;
  /** Fetch the profile for a user (once). Safe to call repeatedly. */
  load: (userId: string) => Promise<void>;
  /** Replace the cached profile after a mutation (complete/skip). */
  setProfile: (profile: Profile) => void;
  /** Clear on sign-out. */
  reset: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  status: 'idle',
  error: null,

  load: async (userId: string) => {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    try {
      const profile = await onboardingService.getProfile(userId);
      set({ profile, status: 'ready' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load profile';
      set({ status: 'error', error: message });
    }
  },

  setProfile: (profile: Profile) => set({ profile, status: 'ready' }),
  reset: () => set({ profile: null, status: 'idle', error: null }),
}));
