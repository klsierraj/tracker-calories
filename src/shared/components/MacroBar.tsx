import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

interface MacroBarProps {
  label: string;
  consumed: number;
  target: number;
  unit?: string;
  color?: string;
}

/** Dumb progress row for a single macro (consumed vs target). */
export function MacroBar({ label, consumed, target, unit = 'g', color }: MacroBarProps) {
  const pct = target > 0 ? Math.min(100, Math.round((consumed / target) * 100)) : 0;
  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {Math.round(consumed)} / {target} {unit}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={pct}
        aria-label={`${label}: ${Math.round(consumed)} of ${target} ${unit}`}
        sx={{
          height: 8,
          borderRadius: 4,
          ...(color && { '& .MuiLinearProgress-bar': { backgroundColor: color } }),
        }}
      />
    </Box>
  );
}
