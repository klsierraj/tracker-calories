import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import { AppButton } from '@/shared/components';
import { useAuthStore } from '@/features/auth';
import { useActivityStore } from '../hooks/useActivity';
import { EXERCISE_TYPES, caloriesForExercise, type ExerciseType } from '../domain/exercises';

const DEFAULT_MINUTES = 30;

interface LogActivityDialogProps {
  open: boolean;
  onClose: () => void;
  weightKg: number;
}

export function LogActivityDialog({ open, onClose, weightKg }: LogActivityDialogProps) {
  const userId = useAuthStore((s) => s.user?.id);
  const logExercise = useActivityStore((s) => s.logExercise);

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ExerciseType | null>(null);
  const [duration, setDuration] = useState(String(DEFAULT_MINUTES));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setQuery('');
    setSelected(null);
    setDuration(String(DEFAULT_MINUTES));
    setSaving(false);
    setError(null);
  };

  const filtered = EXERCISE_TYPES.filter((e) =>
    e.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const minutes = Number(duration) || 0;
  const calories = selected ? caloriesForExercise(selected.met, weightKg, minutes) : 0;

  const handleAdd = async () => {
    if (!userId || !selected || minutes <= 0) return;
    setSaving(true);
    setError(null);
    try {
      await logExercise(userId, { type: selected.name, durationMin: minutes, calories });
      reset();
      onClose();
    } catch {
      setError('Could not save the activity');
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ transition: { onExited: reset } }}
    >
      {!selected ? (
        <>
          <DialogTitle>Add activity</DialogTitle>
          <DialogContent>
            <TextField
              placeholder="Search"
              fullWidth
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ mb: 1 }}
            />
            <Stack sx={{ maxHeight: 340, overflowY: 'auto' }}>
              {filtered.map((exercise) => (
                <Box
                  key={exercise.name}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelected(exercise)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected(exercise)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    py: 1.5,
                    borderBottom: 1,
                    borderColor: 'divider',
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <Box sx={{ fontSize: 24 }}>{exercise.emoji}</Box>
                    <Typography sx={{ fontWeight: 600 }}>{exercise.name}</Typography>
                  </Stack>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography sx={{ fontWeight: 700 }}>
                      {caloriesForExercise(exercise.met, weightKg, DEFAULT_MINUTES)} kcal
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {DEFAULT_MINUTES} min
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button color="inherit" onClick={onClose}>
              Cancel
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle>
            {selected.emoji} {selected.name}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                label="Duration (minutes)"
                type="number"
                inputMode="numeric"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                autoFocus
              />
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
                <Typography variant="body2" color="text.secondary">
                  Calories burned in {minutes} minutes
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {calories} kcal
                </Typography>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button color="inherit" onClick={() => setSelected(null)} disabled={saving}>
              Back
            </Button>
            <AppButton onClick={() => void handleAdd()} disabled={saving || minutes <= 0}>
              {saving ? 'Adding…' : 'Add'}
            </AppButton>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
