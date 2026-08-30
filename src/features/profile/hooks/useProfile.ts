import { useEffect, useState } from 'react';
import { profileService, type Profile, type WeightLog } from '../services/profile.service';

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    let mounted = true;
    setLoading(true);
    
    Promise.all([
      profileService.getProfile(userId),
      profileService.getWeightLogs(userId),
    ])
      .then(([p, logs]) => {
        if (!mounted) return;
        setProfile(p);
        setWeightLogs(logs);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [userId]);

  const updateWeight = async (weight: number) => {
    if (!userId) return;
    setUpdating(true);
    setError(null);
    try {
      const updatedProfile = await profileService.updateWeight(userId, weight);
      setProfile(updatedProfile);
      // Refresh logs so the new entry shows up in the chart
      const updatedLogs = await profileService.getWeightLogs(userId);
      setWeightLogs(updatedLogs);
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setUpdating(false);
    }
  };

  return {
    profile,
    weightLogs,
    loading,
    updating,
    error,
    updateWeight,
  };
}
