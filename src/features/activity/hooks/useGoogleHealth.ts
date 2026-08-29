import { useCallback, useEffect, useState } from 'react';
import { localDate } from '@/shared/utils';
import { googleHealthService } from '../services/googleHealth.service';
import { useActivityStore } from './useActivity';

interface GoogleHealthState {
  connected: boolean | null;
  syncing: boolean;
  connect: () => void;
  refresh: () => Promise<void>;
}

export function useGoogleHealth(userId: string | undefined, enabled: boolean): GoogleHealthState {
  const load = useActivityStore((s) => s.load);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [syncing, setSyncing] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setSyncing(true);
    try {
      const result = await googleHealthService.sync();
      setConnected(result.connected);
      if (result.connected) await load(userId, localDate());
    } catch {
      setConnected(false);
    } finally {
      setSyncing(false);
    }
  }, [userId, load]);

  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(timer);
  }, [enabled, refresh]);

  const connect = useCallback(() => {
    if (userId) void googleHealthService.startConnect(userId);
  }, [userId]);

  return { connected, syncing, connect, refresh };
}
