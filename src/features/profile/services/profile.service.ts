import { supabase } from '@/lib/supabase';
import type { Database } from '@/shared/types/database.types';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type WeightLog = Database['public']['Tables']['weight_logs']['Row'];

export const profileService = {
  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
      
    if (error) throw error;
    return data;
  },

  async updateWeight(userId: string, weight: number): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ weight })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getWeightLogs(userId: string): Promise<WeightLog[]> {
    const { data, error } = await supabase
      .from('weight_logs')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true });

    if (error) throw error;
    return data;
  }
};
