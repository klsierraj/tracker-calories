import { supabase } from '@/lib/supabase';
import type { Activity } from '@/shared/types/database.types';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_HEALTH_CLIENT_ID;
const REDIRECT_URI = 'https://scenamfihinkrbnklxts.supabase.co/functions/v1/google-health-auth';
const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const SCOPES = [
  'https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly',
  'https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly',
].join(' ');

export const googleHealthService = {
  async startConnect(userId: string): Promise<void> {
    const state = crypto.randomUUID();
    const { error } = await supabase.from('oauth_states').insert({ state, user_id: userId });
    if (error) throw error;

    const url = new URL(AUTH_ENDPOINT);
    url.searchParams.set('client_id', CLIENT_ID);
    url.searchParams.set('redirect_uri', REDIRECT_URI);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', SCOPES);
    url.searchParams.set('access_type', 'offline');
    url.searchParams.set('prompt', 'consent');
    url.searchParams.set('state', state);
    window.location.href = url.toString();
  },

  async sync(): Promise<{ connected: boolean; summary?: Activity }> {
    const date = new Date().toLocaleDateString('en-CA');
    const { data, error } = await supabase.functions.invoke('sync-activity', { body: { date } });
    if (error) throw error;
    return data as { connected: boolean; summary?: Activity };
  },
};
