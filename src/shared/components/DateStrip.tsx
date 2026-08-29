import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { weekdayLetter, dayNumber } from '@/shared/utils';

interface DateStripProps {
  days: string[];
  selected: string;
  onSelect: (date: string) => void;
}

export function DateStrip({ days, selected, onSelect }: DateStripProps) {
  return (
    <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5 }}>
      {days.map((date) => {
        const isSelected = date === selected;
        return (
          <Box
            key={date}
            role="button"
            aria-pressed={isSelected}
            tabIndex={0}
            onClick={() => onSelect(date)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(date)}
            sx={{
              flex: '1 0 auto',
              minWidth: 44,
              textAlign: 'center',
              py: 1,
              borderRadius: 2,
              cursor: 'pointer',
              border: 1,
              borderColor: isSelected ? 'primary.main' : 'divider',
              bgcolor: isSelected ? 'primary.main' : 'transparent',
              color: isSelected ? 'primary.contrastText' : 'text.primary',
              '&:focus-visible': { outline: 2, outlineColor: 'text.primary', outlineOffset: 2 },
            }}
          >
            <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
              {weekdayLetter(date)}
            </Typography>
            <Typography sx={{ fontWeight: 700 }}>{dayNumber(date)}</Typography>
          </Box>
        );
      })}
    </Stack>
  );
}
