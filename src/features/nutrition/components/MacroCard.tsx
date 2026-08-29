import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { MealAnalysis } from '../domain/meal.schema';

interface MacroCardProps {
  analysis: MealAnalysis;
}

const MACROS = [
  { key: 'protein', label: 'Protein' },
  { key: 'carbs', label: 'Carbs' },
  { key: 'fat', label: 'Fat' },
] as const;

export function MacroCard({ analysis }: MacroCardProps) {
  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h3" sx={{ fontWeight: 800 }}>
          {Math.round(analysis.calories)}
          <Typography component="span" variant="h6" color="text.secondary">
            {' '}
            kcal
          </Typography>
        </Typography>
      </Box>

      <Stack direction="row" spacing={1.5}>
        {MACROS.map((macro) => (
          <Box
            key={macro.key}
            sx={{ flex: 1, p: 1.5, borderRadius: 2, border: 1, borderColor: 'divider', textAlign: 'center' }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {Math.round(analysis[macro.key])}g
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {macro.label}
            </Typography>
          </Box>
        ))}
      </Stack>

      {analysis.items.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {analysis.items.map((item) => (
            <Chip key={item} label={item} size="small" variant="outlined" />
          ))}
        </Box>
      )}
    </Stack>
  );
}
