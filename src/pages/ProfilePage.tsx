import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer 
} from 'recharts';
import { AppLayout, AppCard, AppButton } from '@/shared/components';
import { useAuthStore } from '@/features/auth';
import { useProfile } from '@/features/profile/hooks/useProfile';
import { useFitnessPlan } from '@/features/onboarding';

export function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const plan = useFitnessPlan();
  const { profile, weightLogs, loading, updating, error, updateWeight } = useProfile(user?.id);
  
  const [newWeight, setNewWeight] = useState('');

  const handleUpdateWeight = async () => {
    const val = parseFloat(newWeight);
    if (!isNaN(val) && val > 0) {
      await updateWeight(val);
      setNewWeight('');
    }
  };

  const fullName = (user?.user_metadata?.full_name as string) ?? '';

  const chartData = weightLogs.map((log) => ({
    date: new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    weight: log.weight,
  }));

  return (
    <AppLayout
      maxWidth="sm"
      header={
        <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Toolbar>
            <IconButton edge="start" onClick={() => navigate(-1)} sx={{ mr: 1 }}>
              <ArrowBackRounded />
            </IconButton>
            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 800 }}>
              Profile
            </Typography>
          </Toolbar>
        </AppBar>
      }
    >
      <Stack spacing={3} sx={{ py: 2 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {error && <Alert severity="error">{error}</Alert>}
            
            <AppCard>
              <Stack spacing={2}>
                <Typography variant="overline" color="text.secondary">
                  Personal Information
                </Typography>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Name</Typography>
                  <Typography sx={{ fontWeight: 600 }}>{fullName}</Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Sex</Typography>
                  <Typography sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                    {profile?.sex ?? 'Not set'}
                  </Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Height</Typography>
                  <Typography sx={{ fontWeight: 600 }}>
                    {profile?.height ? `${profile.height} cm` : 'Not set'}
                  </Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Target Weight</Typography>
                  <Typography sx={{ fontWeight: 600 }}>
                    {plan?.targetWeight ? `${plan.targetWeight} kg` : 'Not set'}
                  </Typography>
                </Stack>
              </Stack>
            </AppCard>

            <AppCard>
              <Stack spacing={2}>
                <Typography variant="overline" color="text.secondary">
                  Update Weight
                </Typography>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
                  <TextField
                    label="Current Weight (kg)"
                    type="number"
                    inputMode="decimal"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    fullWidth
                    disabled={updating}
                  />
                  <AppButton 
                    onClick={() => void handleUpdateWeight()} 
                    disabled={!newWeight || updating}
                    sx={{ height: 56, px: 3 }}
                  >
                    {updating ? 'Saving...' : 'Update'}
                  </AppButton>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Current weight: {profile?.weight ? `${profile.weight} kg` : 'Not set'}
                </Typography>
              </Stack>
            </AppCard>

            <AppCard>
              <Stack spacing={2}>
                <Typography variant="overline" color="text.secondary">
                  Weight Progress
                </Typography>
                {chartData.length === 0 ? (
                  <Box sx={{ py: 4, textAlign: 'center' }}>
                    <Typography color="text.secondary">No weight data logged yet.</Typography>
                  </Box>
                ) : (
                  <Box sx={{ height: 300, width: '100%', mt: 2 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 12 }} 
                          tickMargin={10}
                        />
                        <YAxis 
                          domain={['dataMin - 2', 'dataMax + 2']} 
                          tick={{ fontSize: 12 }}
                        />
                        <RechartsTooltip 
                          contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="weight" 
                          stroke="#10b981" 
                          strokeWidth={3}
                          dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Box>
                )}
              </Stack>
            </AppCard>
          </>
        )}
      </Stack>
    </AppLayout>
  );
}
