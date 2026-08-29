import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import type { ReactNode } from 'react';

interface SelectableCardProps {
  selected: boolean;
  onSelect: () => void;
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  disabled?: boolean;
}

export function SelectableCard({
  selected,
  onSelect,
  title,
  subtitle,
  leading,
  disabled = false,
}: SelectableCardProps) {
  const activate = () => {
    if (!disabled) onSelect();
  };

  return (
    <Box
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={activate}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2,
        borderRadius: 3,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        border: 2,
        borderColor: selected ? 'primary.main' : 'divider',
        bgcolor: selected ? 'action.selected' : 'background.paper',
        transition: 'border-color .15s, background-color .15s',
        '&:hover': { borderColor: disabled ? 'divider' : selected ? 'primary.main' : 'text.secondary' },
        '&:focus-visible': { outline: 2, outlineColor: 'text.primary', outlineOffset: 2 },
      }}
    >
      {leading != null && <Box sx={{ fontSize: 28, lineHeight: 1 }}>{leading}</Box>}
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {selected && <CheckCircleRounded color="primary" />}
    </Box>
  );
}
