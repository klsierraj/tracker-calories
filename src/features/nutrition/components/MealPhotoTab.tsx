import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import { AppButton } from '@/shared/components';
import { useMealCapture } from '../hooks/useMealCapture';
import { CameraInput } from './CameraInput';
import { MacroCard } from './MacroCard';

interface MealPhotoTabProps {
  onSaved: () => void;
}

export function MealPhotoTab({ onSaved }: MealPhotoTabProps) {
  const { status, preview, analysis, error, analyze, save, reset } = useMealCapture(onSaved);
  const busy = status === 'analyzing' || status === 'saving';

  return (
    <Stack spacing={2.5} sx={{ pt: 1 }}>
      {preview && (
        <Box
          component="img"
          src={preview}
          alt="Meal preview"
          sx={{ width: '100%', borderRadius: 2, maxHeight: 220, objectFit: 'cover' }}
        />
      )}

      {status === 'idle' && (
        <Typography variant="body2" color="text.secondary">
          Take a photo of your plate and we'll estimate its macros.
        </Typography>
      )}

      {status === 'analyzing' && (
        <Stack spacing={1.5} sx={{ alignItems: 'center', py: 2 }}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">
            Analyzing your meal…
          </Typography>
        </Stack>
      )}

      {analysis && (status === 'ready' || status === 'saving') && <MacroCard analysis={analysis} />}

      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        {status === 'idle' && <CameraInput onFile={analyze} label="Take photo" />}
        {(status === 'ready' || status === 'saving' || status === 'error') && (
          <Button color="inherit" onClick={reset} disabled={busy}>
            Retake
          </Button>
        )}
        {(status === 'ready' || status === 'saving') && (
          <AppButton onClick={() => void save()} disabled={busy}>
            {status === 'saving' ? 'Saving…' : 'Save meal'}
          </AppButton>
        )}
      </Stack>
    </Stack>
  );
}
