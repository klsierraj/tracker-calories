import { useState, type DragEvent } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import FileUploadRounded from '@mui/icons-material/FileUploadRounded';
import { AppButton } from '@/shared/components';
import { useMealCapture } from '../hooks/useMealCapture';
import { CameraInput } from './CameraInput';
import { MacroCard } from './MacroCard';

import type { Meal } from '@/shared/types/database.types';

interface MealPhotoTabProps {
  mealType: Meal['meal_type'];
  onSaved: () => void;
}

export function MealPhotoTab({ mealType, onSaved }: MealPhotoTabProps) {
  const { status, preview, analysis, error, recents, analyze, selectRecent, save, reset } = useMealCapture(mealType, onSaved);
  const [context, setContext] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const busy = status === 'analyzing' || status === 'saving';

  const handleFile = (file: File) => {
    setPendingFile(file);
    setShowWarning(false);
  };

  const handleAnalyze = () => {
    if (!pendingFile) return;
    if (context.trim().length < 3 && !showWarning) {
      setShowWarning(true);
      return;
    }
    setShowWarning(false);
    void analyze(pendingFile, context || undefined);
  };

  const handleReset = () => {
    reset();
    setContext('');
    setPendingFile(null);
    setIsDragging(false);
    setShowWarning(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFile(file);
    }
  };

  return (
    <Stack spacing={2.5} sx={{ pt: 1 }}>
      {(preview || pendingFile) && (
        <Box
          component="img"
          src={preview || (pendingFile ? URL.createObjectURL(pendingFile) : undefined)}
          alt="Meal preview"
          sx={{ width: '100%', borderRadius: 2, maxHeight: 220, objectFit: 'cover' }}
        />
      )}

      {status === 'idle' && !pendingFile && (
        <Box
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          sx={{
            py: 4,
            px: 2,
            border: '2px dashed',
            borderColor: isDragging ? 'primary.main' : 'divider',
            borderRadius: 2,
            bgcolor: isDragging ? 'action.hover' : 'transparent',
            textAlign: 'center',
            transition: 'all 0.2s',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <FileUploadRounded sx={{ fontSize: 40, color: isDragging ? 'primary.main' : 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            Drag & drop an image here, or
          </Typography>
          <CameraInput onFile={handleFile} label="Take photo / Browse" />
        </Box>
      )}

      {status === 'idle' && !pendingFile && recents.length > 0 && (
        <>
          <Typography variant="overline" color="text.secondary">
            Recent AI Meals
          </Typography>
          <Stack sx={{ maxHeight: 240, overflowY: 'auto' }}>
            {recents.map((food) => (
              <Box
                key={food.id}
                role="button"
                tabIndex={0}
                onClick={() => selectRecent(food)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && selectRecent(food)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  py: 1.25,
                  borderBottom: 1,
                  borderColor: 'divider',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 600 }}>
                    {food.name}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  {Math.round(Number(food.calories) || 0)} kcal
                </Typography>
              </Box>
            ))}
          </Stack>
        </>
      )}

      {status === 'idle' && pendingFile && (
        <>
          <TextField
            label="Extra details (optional)"
            placeholder="e.g. has habanero sauce, queso costeño inside…"
            value={context}
            onChange={(e) => {
              setContext(e.target.value);
              if (showWarning && e.target.value.trim().length >= 3) {
                setShowWarning(false);
              }
            }}
            multiline
            minRows={2}
            maxRows={4}
          />
          {showWarning && (
            <Alert severity="warning" sx={{ mt: 1 }}>
              Sin detalles extra, el cálculo será aproximado y es más complejo analizar (ej. no podemos adivinar si tiene mantequilla oculta o su peso). ¿Deseas continuar?
            </Alert>
          )}
          <AppButton onClick={handleAnalyze}>
            {showWarning ? 'Continue anyway' : 'Analyze meal'}
          </AppButton>
        </>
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
        {(status === 'idle' && pendingFile) && (
          <Button color="inherit" onClick={handleReset}>
            Cancel
          </Button>
        )}
        {(status === 'ready' || status === 'saving' || status === 'error') && (
          <Button color="inherit" onClick={handleReset} disabled={busy}>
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
