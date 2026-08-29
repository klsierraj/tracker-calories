import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import DirectionsRunRounded from '@mui/icons-material/DirectionsRunRounded';
import DirectionsWalkRounded from '@mui/icons-material/DirectionsWalkRounded';
import LocalFireDepartmentRounded from '@mui/icons-material/LocalFireDepartmentRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import { AppButton, AppCard, AppLayout, BmiRangeBar, DateStrip, MacroBar, ThemeToggle } from '@/shared/components';
import { localDate, lastNDays } from '@/shared/utils';
import { useAuthStore } from '@/features/auth';
import { useFitnessPlan } from '@/features/onboarding';
import { MealCaptureDialog, useMeals } from '@/features/nutrition';
import { LogActivityDialog, useActivity, useGoogleHealth, computeBudget } from '@/features/activity';

const DIRECTION_COPY = {
  lose: (kg: number) => `${kg} kg to lose to reach your goal`,
  gain: (kg: number) => `${kg} kg to gain to reach your goal`,
  maintain: () => 'Maintaining your weight ⚖️',
} as const;

const BMI_LABEL = {
  underweight: 'Underweight',
  normal: 'Healthy',
  overweight: 'Overweight',
  obese: 'Obese',
} as const;

function readHealthStatus(): { severity: 'success' | 'error'; text: string } | null {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('health');
  if (status === 'connected') return { severity: 'success', text: 'Google Health connected' };
  if (status === 'error') {
    const reason = params.get('reason');
    const detail = params.get('detail');
    const suffix = reason ? ` (${reason}${detail ? `: ${detail}` : ''})` : '';
    return { severity: 'error', text: `Couldn't connect Google Health${suffix}` };
  }
  return null;
}

export function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const plan = useFitnessPlan();
  const [selectedDate, setSelectedDate] = useState(localDate());
  const days = lastNDays(7);
  const isToday = selectedDate === localDate();

  const { meals, consumed } = useMeals(user?.id, selectedDate);
  const activity = useActivity(user?.id, selectedDate);
  const health = useGoogleHealth(user?.id, isToday);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [healthMsg, setHealthMsg] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    readHealthStatus,
  );

  const budgetBreakdown = plan
    ? computeBudget(plan.macros.calories, activity.activeKcal, activity.exercises)
    : null;
  const budget = budgetBreakdown?.total ?? 0;

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('health')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const fullName = (user?.user_metadata?.full_name as string) ?? '';
  const firstName = fullName.trim().split(/\s+/)[0] || 'there';

  return (
    <AppLayout
      maxWidth="sm"
      header={
        <AppBar
          position="static"
          color="transparent"
          elevation={0}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 800 }}>
              Hi, {firstName} 👋
            </Typography>
            <ThemeToggle />
            <Tooltip title="Sign out">
              <IconButton aria-label="Sign out" color="inherit" onClick={() => void signOut()}>
                <LogoutRounded />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>
      }
    >
      <Stack spacing={3}>
        <DateStrip days={days} selected={selectedDate} onSelect={setSelectedDate} />

        {!plan ? (
          <AppCard>
            <Stack spacing={2}>
              <Typography variant="h6">Finish setting up your profile</Typography>
              <Typography variant="body2" color="text.secondary">
                Add a few details and we'll show your goal progress and daily macro targets.
              </Typography>
              <AppButton onClick={() => navigate('/onboarding')}>Complete profile</AppButton>
            </Stack>
          </AppCard>
        ) : (
          <>
            <AppCard>
              <Stack spacing={2}>
                <Typography variant="overline" color="text.secondary">
                  Your goal
                </Typography>
                <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h3" component="p" sx={{ fontWeight: 800 }}>
                      {plan.currentWeight}
                      <Typography component="span" variant="h6" color="text.secondary">
                        {' '}
                        kg
                      </Typography>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Goal: {plan.targetWeight} kg
                    </Typography>
                  </Box>
                  <Chip
                    label={`BMI ${plan.bmi} · ${BMI_LABEL[plan.bmiCategory]}`}
                    color={plan.bmiCategory === 'normal' ? 'success' : 'default'}
                    variant="outlined"
                  />
                </Stack>
                <Typography sx={{ fontWeight: 600 }}>
                  {DIRECTION_COPY[plan.direction](plan.weightDelta)}
                  {plan.weeksToGoal > 0 && (
                    <Typography component="span" color="text.secondary">
                      {' '}
                      · ~{plan.weeksToGoal} weeks
                    </Typography>
                  )}
                </Typography>
                <Divider />
                <BmiRangeBar bmi={plan.bmi} healthyRange={plan.healthyRange} />
              </Stack>
            </AppCard>

            <AppCard>
              <Stack spacing={2.5}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <Typography variant="overline" color="text.secondary">
                    Today's budget
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {Math.round(consumed.calories)} / {budget} kcal
                  </Typography>
                </Stack>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    {budget}
                    <Typography component="span" variant="h6" color="text.secondary">
                      {' '}
                      kcal today
                    </Typography>
                  </Typography>
                  {budgetBreakdown && (budgetBreakdown.neat > 0 || budgetBreakdown.exercise > 0) && (
                    <Typography variant="body2" color="text.secondary">
                      Base {budgetBreakdown.base}
                      {budgetBreakdown.neat > 0 && ` · NEAT +${budgetBreakdown.neat}`}
                      {budgetBreakdown.exercise > 0 && ` · Exercise +${budgetBreakdown.exercise}`}
                    </Typography>
                  )}
                  {plan.direction === 'maintain' ? (
                    <Typography variant="body2" color="text.secondary">
                      Maintenance calories
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Maintenance {plan.maintenanceCalories} kcal ·{' '}
                      {plan.direction === 'lose' ? '−' : '+'}
                      {plan.dailyCalorieChange}/day to {plan.direction} {plan.weeklyRate} kg/week
                    </Typography>
                  )}
                </Box>
                <Stack spacing={2}>
                  <MacroBar label="Protein" consumed={consumed.protein} target={plan.macros.protein} />
                  <MacroBar label="Carbs" consumed={consumed.carbs} target={plan.macros.carbs} />
                  <MacroBar label="Fat" consumed={consumed.fat} target={plan.macros.fat} />
                </Stack>
              </Stack>
            </AppCard>
          </>
        )}

        <AppCard>
          <Stack spacing={2}>
            <Typography variant="overline" color="text.secondary">
              Today's activity
            </Typography>
            <Stack direction="row" spacing={1.5}>
              {[
                {
                  label: 'Steps',
                  value: activity.steps.toLocaleString(),
                  icon: <DirectionsWalkRounded />,
                  color: '#2563EB',
                },
                {
                  label: 'Burned',
                  value: `${activity.totalKcal || activity.activeKcal} kcal`,
                  icon: <LocalFireDepartmentRounded />,
                  color: '#EA580C',
                },
                {
                  label: 'Resting HR',
                  value: activity.restingHeartRate != null ? `${activity.restingHeartRate} bpm` : '—',
                  icon: <FavoriteRounded />,
                  color: '#DC2626',
                },
              ].map((stat) => (
                <Box
                  key={stat.label}
                  sx={{ flex: 1, p: 1.5, borderRadius: 2, border: 1, borderColor: 'divider', textAlign: 'center' }}
                >
                  <Box sx={{ color: stat.color, display: 'flex', justifyContent: 'center', mb: 0.5 }}>
                    {stat.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              ))}
            </Stack>
            {activity.exercises.length > 0 && (
              <Stack divider={<Divider />}>
                {activity.exercises.map((ex) => (
                  <Stack
                    key={ex.id}
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'center', py: 1.25 }}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 600 }}>{ex.type ?? 'Exercise'}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {ex.duration_min ? `${ex.duration_min} min` : ''}
                        {ex.avg_heart_rate ? ` · ${ex.avg_heart_rate} bpm` : ''}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {Math.round(ex.calories ?? 0)} kcal
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            )}
            {isToday && (
              <>
                <AppButton
                  variant="outlined"
                  color="inherit"
                  startIcon={<DirectionsRunRounded />}
                  onClick={() => setActivityOpen(true)}
                  sx={{ borderColor: 'divider' }}
                >
                  Log activity
                </AppButton>
                {health.connected === false && (
                  <Button color="inherit" onClick={health.connect} sx={{ color: 'text.secondary' }}>
                    Connect Google Health
                  </Button>
                )}
                {health.connected && (
                  <Button
                    color="inherit"
                    onClick={() => void health.refresh()}
                    disabled={health.syncing}
                    sx={{ color: 'text.secondary' }}
                  >
                    {health.syncing ? 'Syncing…' : 'Refresh Google Health'}
                  </Button>
                )}
              </>
            )}
          </Stack>
        </AppCard>

        <AppCard>
          <Stack spacing={2}>
            <Typography variant="overline" color="text.secondary">
              Today's meals
            </Typography>
            {meals.length === 0 ? (
              <Box sx={{ py: 3, textAlign: 'center' }}>
                <Typography color="text.secondary">No meals logged yet.</Typography>
              </Box>
            ) : (
              <Stack divider={<Divider />}>
                {meals.map((meal) => (
                  <Stack
                    key={meal.id}
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'center', py: 1.5 }}
                  >
                    <Box sx={{ minWidth: 0, pr: 2 }}>
                      <Typography noWrap sx={{ fontWeight: 600 }}>
                        {meal.items?.join(', ') || 'Meal'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        P {Math.round(meal.protein ?? 0)}g · C {Math.round(meal.carbs ?? 0)}g · F{' '}
                        {Math.round(meal.fat ?? 0)}g
                      </Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {Math.round(meal.calories ?? 0)} kcal
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            )}
            {isToday && <AppButton onClick={() => setCaptureOpen(true)}>Add a meal</AppButton>}
          </Stack>
        </AppCard>
      </Stack>

      <MealCaptureDialog open={captureOpen} onClose={() => setCaptureOpen(false)} />
      <LogActivityDialog
        open={activityOpen}
        onClose={() => setActivityOpen(false)}
        weightKg={plan?.currentWeight ?? 70}
      />
      <Snackbar
        open={healthMsg != null}
        autoHideDuration={4000}
        onClose={() => setHealthMsg(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {healthMsg ? (
          <Alert severity={healthMsg.severity} onClose={() => setHealthMsg(null)}>
            {healthMsg.text}
          </Alert>
        ) : undefined}
      </Snackbar>
    </AppLayout>
  );
}
