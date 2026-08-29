import { supabase } from '@/lib/supabase';
import type { Profile } from '@/shared/types/database.types';
import { toProfileFields, type OnboardingData } from '../domain/onboarding.schema';

export const onboardingService = {
  /** Returns the user's profile row, or null if they have none yet. */
  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  /** Persist completed onboarding data and mark the user as onboarded. */
  async complete(userId: string, data: OnboardingData): Promise<Profile> {
    const { data: row, error } = await supabase
      .from('profiles')
      .upsert(
        { user_id: userId, ...toProfileFields(data), onboarded: true },
        { onConflict: 'user_id' },
      )
      .select()
      .single();
    if (error) throw error;
    return row;
  },

  /** Mark the user as onboarded without capturing any data (Skip). */
  async skip(userId: string): Promise<Profile> {
    const { data: row, error } = await supabase
      .from('profiles')
      .upsert({ user_id: userId, onboarded: true }, { onConflict: 'user_id' })
      .select()
      .single();
    if (error) throw error;
    return row;
  },
};
