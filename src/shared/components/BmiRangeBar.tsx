import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

const MIN = 15;
const MAX = 35;

interface Zone {
  key: string;
  label: string;
  from: number;
  to: number;
  token: 'under' | 'healthy' | 'over' | 'obese';
}

const ZONES: Zone[] = [
  { key: 'under', label: 'Under', from: 15, to: 18.5, token: 'under' },
  { key: 'healthy', label: 'Healthy', from: 18.5, to: 25, token: 'healthy' },
  { key: 'over', label: 'Over', from: 25, to: 30, token: 'over' },
  { key: 'obese', label: 'Obese', from: 30, to: 35, token: 'obese' },
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

interface BmiRangeBarProps {
  bmi: number;
  /** Optional healthy weight range (kg) shown as a caption. */
  healthyRange?: { min: number; max: number };
}

/**
 * Dumb BMI scale: colored zones (under / healthy / over / obese) with a marker
 * at the user's BMI. Accessible — zones are labeled with text (not color alone)
 * and the whole bar is described for screen readers.
 */
export function BmiRangeBar({ bmi, healthyRange }: BmiRangeBarProps) {
  const markerPct = ((clamp(bmi, MIN, MAX) - MIN) / (MAX - MIN)) * 100;

  const zoneColor = (token: Zone['token']) => (theme: import('@mui/material/styles').Theme) => {
    switch (token) {
      case 'healthy':
        return alpha(theme.palette.success.main, 0.5);
      case 'over':
        return alpha(theme.palette.primary.main, 0.55);
      case 'obese':
        return alpha(theme.palette.error.main, 0.5);
      default:
        return theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)';
    }
  };

  return (
    <Box
      role="img"
      aria-label={`BMI ${bmi}${
        healthyRange ? `, healthy weight ${healthyRange.min} to ${healthyRange.max} kg` : ''
      }`}
    >
      <Box sx={{ position: 'relative', pt: 2.5 }}>
        {/* Marker */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: `${markerPct}%`,
            transform: 'translateX(-50%)',
            textAlign: 'center',
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
            You · {bmi}
          </Typography>
          <Box
            sx={{
              width: 2,
              height: 10,
              mx: 'auto',
              bgcolor: 'text.primary',
              borderRadius: 1,
            }}
          />
        </Box>

        {/* Zones */}
        <Box sx={{ display: 'flex', height: 12, borderRadius: 2, overflow: 'hidden' }}>
          {ZONES.map((z) => (
            <Box key={z.key} sx={{ flexGrow: z.to - z.from, bgcolor: zoneColor(z.token) }} />
          ))}
        </Box>

        {/* Zone labels */}
        <Box sx={{ display: 'flex', mt: 0.5 }}>
          {ZONES.map((z) => (
            <Typography
              key={z.key}
              variant="caption"
              color="text.secondary"
              sx={{ flexGrow: z.to - z.from, textAlign: 'center' }}
            >
              {z.label}
            </Typography>
          ))}
        </Box>
      </Box>

      {healthyRange && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Healthy weight for your height:{' '}
          <strong>
            {healthyRange.min}–{healthyRange.max} kg
          </strong>
        </Typography>
      )}
    </Box>
  );
}
