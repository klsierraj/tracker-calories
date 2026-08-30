import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import QrCodeScannerRounded from '@mui/icons-material/QrCodeScannerRounded';
import { AppButton } from '@/shared/components';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';
import type { Meal } from '@/shared/types/database.types';

interface MealScanTabProps {
  mealType: Meal['meal_type'];
  onSaved: () => void;
}

export function MealScanTab({ mealType, onSaved }: MealScanTabProps) {
  const {
    videoRef,
    status,
    food,
    measures,
    measure,
    chooseMeasure,
    quantity,
    setQuantity,
    grams,
    macros,
    startScanner,
    save,
    saving,
    reset,
    error,
  } = useBarcodeScanner(mealType, onSaved);

  // Product found → portion selection (mirrors MealSearchTab selected view).
  if (food) {
    return (
      <Stack spacing={2.5} sx={{ pt: 1 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {food.name}
          </Typography>
          {food.brand && (
            <Typography variant="caption" color="text.secondary">
              {food.brand}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1.5}>
          <TextField
            label="Qty"
            type="number"
            inputMode="decimal"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            sx={{ maxWidth: 110 }}
            autoFocus
          />
          <TextField
            select
            label="Measure"
            fullWidth
            value={measure?.label ?? ''}
            onChange={(e) => {
              const next = measures.find((m) => m.label === e.target.value);
              if (next) chooseMeasure(next);
            }}
          >
            {measures.map((m) => (
              <MenuItem key={m.label} value={m.label}>
                {m.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {macros && (
          <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {macros.calories} kcal
            </Typography>
            <Typography variant="body2" color="text.secondary">
              P {macros.protein}g · C {macros.carbs}g · F {macros.fat}g · {Math.round(grams)} g
            </Typography>
          </Box>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
          <Button color="inherit" onClick={reset} disabled={saving}>
            Scan again
          </Button>
          <AppButton onClick={() => void save()} disabled={saving}>
            {saving ? 'Adding…' : 'Add'}
          </AppButton>
        </Stack>
      </Stack>
    );
  }

  // Scanning / idle view.
  return (
    <Stack spacing={2.5} sx={{ pt: 1 }}>
      {/* Video element — always in DOM, hidden when not scanning. */}
      <Box
        component="video"
        ref={videoRef}
        muted
        playsInline
        sx={{
          width: '100%',
          minHeight: status === 'scanning' ? 240 : 0,
          borderRadius: 2,
          objectFit: 'cover',
          display: status === 'scanning' ? 'block' : 'none',
        }}
      />

      {status === 'looking-up' && (
        <Stack spacing={1.5} sx={{ alignItems: 'center', py: 3 }}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">
            Looking up product…
          </Typography>
        </Stack>
      )}

      {status === 'idle' && (
        <Box sx={{ py: 3, textAlign: 'center' }}>
          <QrCodeScannerRounded sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography variant="body2" color="text.secondary">
            Scan a barcode on a food package to look up its nutrition info.
          </Typography>
        </Box>
      )}

      {error && <Alert severity="error">{error}</Alert>}

      {(status === 'idle' || status === 'not-found' || status === 'error') && (
        <AppButton startIcon={<QrCodeScannerRounded />} onClick={() => void startScanner()}>
          {status === 'idle' ? 'Start scanning' : 'Try again'}
        </AppButton>
      )}
    </Stack>
  );
}
