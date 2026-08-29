import { Controller } from 'react-hook-form';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Slider from '@mui/material/Slider';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { AppButton, AppLayout, BmiRangeBar, ThemeToggle } from '@/shared/components';
import { useOnboarding } from '../hooks/useOnboarding';
import { SelectableCard } from './SelectableCard';
import { GOALS, SEXES, EXPERIENCE_LEVELS, WEIGHT_UNITS, PACES } from '../domain/onboarding.schema';

const STEP_LABELS = ['Goal', 'You', 'Training', 'Target'];

interface OnboardingWizardProps {
  onDone: () => void;
}

export function OnboardingWizard({ onDone }: OnboardingWizardProps) {
  const { form, activeStep, isLastStep, next, back, skip, submitting, error, target } =
    useOnboarding(onDone);
  const { control, register, formState } = form;
  const { errors } = formState;

  return (
    <AppLayout
      maxWidth="sm"
      header={
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2 }}>
          <Button color="inherit" onClick={skip} disabled={submitting} sx={{ color: 'text.secondary' }}>
            Skip
          </Button>
          <ThemeToggle />
        </Box>
      }
    >
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {STEP_LABELS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box sx={{ flex: 1 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {activeStep === 0 && (
            <Stack spacing={2}>
              <Typography variant="h5" component="h1">
                What's your main goal?
              </Typography>
              <Controller
                control={control}
                name="goal"
                render={({ field }) => (
                  <Stack spacing={1.5} role="radiogroup" aria-label="Fitness goal">
                    {GOALS.map((g) => (
                      <SelectableCard
                        key={g.value}
                        title={g.label}
                        leading={g.emoji}
                        selected={field.value === g.value}
                        onSelect={() => field.onChange(g.value)}
                      />
                    ))}
                  </Stack>
                )}
              />
              {errors.goal && (
                <Typography variant="body2" color="error">
                  {errors.goal.message}
                </Typography>
              )}
            </Stack>
          )}

          {activeStep === 1 && (
            <Stack spacing={3}>
              <Typography variant="h5" component="h1">
                Tell us about you
              </Typography>

              <Box>
                <Typography gutterBottom>Sex</Typography>
                <Controller
                  control={control}
                  name="sex"
                  render={({ field }) => (
                    <ToggleButtonGroup
                      exclusive
                      fullWidth
                      value={field.value ?? null}
                      onChange={(_e, v) => v && field.onChange(v)}
                      aria-label="Sex"
                    >
                      {SEXES.map((s) => (
                        <ToggleButton key={s.value} value={s.value}>
                          {s.label}
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                  )}
                />
                {errors.sex && (
                  <Typography variant="body2" color="error" sx={{ mt: 0.5 }}>
                    {errors.sex.message}
                  </Typography>
                )}
              </Box>

              <TextField
                label="Age"
                type="number"
                inputMode="numeric"
                error={!!errors.age}
                helperText={errors.age?.message}
                {...register('age')}
              />
              <TextField
                label="Height (cm)"
                type="number"
                inputMode="numeric"
                error={!!errors.height}
                helperText={errors.height?.message}
                {...register('height')}
              />
              <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
                <TextField
                  label="Weight"
                  type="number"
                  inputMode="decimal"
                  error={!!errors.weight}
                  helperText={errors.weight?.message}
                  {...register('weight')}
                />
                <Controller
                  control={control}
                  name="weightUnit"
                  render={({ field }) => (
                    <ToggleButtonGroup
                      exclusive
                      value={field.value}
                      onChange={(_e, v) => v && field.onChange(v)}
                      aria-label="Weight unit"
                      sx={{ mt: 1, flexShrink: 0 }}
                    >
                      {WEIGHT_UNITS.map((u) => (
                        <ToggleButton key={u} value={u} sx={{ px: 2.5 }}>
                          {u}
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                  )}
                />
              </Stack>
            </Stack>
          )}

          {activeStep === 2 && (
            <Stack spacing={4}>
              <Typography variant="h5" component="h1">
                Your training
              </Typography>
              <Box>
                <Typography gutterBottom>Days per week</Typography>
                <Controller
                  control={control}
                  name="daysPerWeek"
                  render={({ field }) => (
                    <Box sx={{ px: 1 }}>
                      <Slider
                        min={1}
                        max={7}
                        step={1}
                        marks
                        valueLabelDisplay="on"
                        value={Number(field.value)}
                        onChange={(_e, v) => field.onChange(v)}
                        aria-label="Days per week"
                      />
                    </Box>
                  )}
                />
              </Box>
              <Box>
                <Typography gutterBottom>Experience level</Typography>
                <Controller
                  control={control}
                  name="experience"
                  render={({ field }) => (
                    <Stack spacing={1.5} role="radiogroup" aria-label="Experience level">
                      {EXPERIENCE_LEVELS.map((lvl) => (
                        <SelectableCard
                          key={lvl.value}
                          title={lvl.label}
                          subtitle={lvl.hint}
                          selected={field.value === lvl.value}
                          onSelect={() => field.onChange(lvl.value)}
                        />
                      ))}
                    </Stack>
                  )}
                />
                {errors.experience && (
                  <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                    {errors.experience.message}
                  </Typography>
                )}
              </Box>
            </Stack>
          )}

          {activeStep === 3 && (
            <Stack spacing={3}>
              <Typography variant="h5" component="h1">
                {target.goal === 'maintain' ? 'Your plan' : 'Your goal weight'}
              </Typography>

              {target.goal === 'maintain' ? (
                <Stack spacing={2}>
                  <Alert severity="info">You'll maintain your current weight.</Alert>
                  {target.maintenanceCalories != null && (
                    <Typography variant="body2" color="text.secondary">
                      Your maintenance is about{' '}
                      <strong>{target.maintenanceCalories} kcal / day</strong>.
                    </Typography>
                  )}
                </Stack>
              ) : (
                <>
                  {target.bmi != null && target.healthyRange != null && (
                    <BmiRangeBar bmi={target.bmi} healthyRange={target.healthyRange} />
                  )}
                  {target.suggested != null && (
                    <Typography variant="body2" color="text.secondary">
                      We suggest{' '}
                      <strong>
                        {target.suggested} {target.unit}
                      </strong>{' '}
                      — the closest healthy weight. Adjust it to your own goal.
                    </Typography>
                  )}
                  <TextField
                    label={`Goal weight (${target.unit})`}
                    type="number"
                    inputMode="decimal"
                    slotProps={{ inputLabel: { shrink: true } }}
                    error={!!errors.targetWeight}
                    helperText={errors.targetWeight?.message}
                    {...register('targetWeight')}
                  />
                  {target.delta && <Alert severity={target.delta.severity}>{target.delta.text}</Alert>}

                  <Box>
                    <Typography gutterBottom>How fast?</Typography>
                    <Controller
                      control={control}
                      name="weeklyRate"
                      render={({ field }) => (
                        <Stack spacing={1.5} role="radiogroup" aria-label="Weekly pace">
                          {PACES.map((pace) => (
                            <SelectableCard
                              key={pace.value}
                              title={pace.label}
                              subtitle={pace.hint}
                              disabled={target.maxRate != null && pace.value > target.maxRate}
                              selected={Number(field.value) === pace.value}
                              onSelect={() => field.onChange(pace.value)}
                            />
                          ))}
                        </Stack>
                      )}
                    />
                    {target.maxRate != null && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        Recommended safe max: {target.maxRate} kg / week
                      </Typography>
                    )}
                    {target.isRateUnsafe && (
                      <Alert severity="warning" sx={{ mt: 1.5 }}>
                        That pace is too aggressive — we'll cap it at {target.maxRate} kg/week for
                        safety.
                      </Alert>
                    )}
                  </Box>

                  {target.weeksToGoal != null && target.targetCalories != null && (
                    <Alert severity="success">
                      ≈ {target.weeksToGoal} weeks · target {target.targetCalories} kcal/day
                      {target.maintenanceCalories != null &&
                        ` (maintenance ${target.maintenanceCalories})`}
                    </Alert>
                  )}
                </>
              )}
            </Stack>
          )}
        </Box>

        <Stack direction="row" spacing={2} sx={{ mt: 4, justifyContent: 'space-between' }}>
          <Button
            color="inherit"
            onClick={back}
            disabled={activeStep === 0 || submitting}
            sx={{ visibility: activeStep === 0 ? 'hidden' : 'visible' }}
          >
            Back
          </Button>
          <AppButton onClick={next} disabled={submitting} size="large" sx={{ minWidth: 140 }}>
            {submitting ? 'Saving…' : isLastStep ? 'Finish' : 'Continue'}
          </AppButton>
        </Stack>
      </Box>
    </AppLayout>
  );
}
