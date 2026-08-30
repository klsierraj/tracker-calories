import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import { AppButton } from '@/shared/components';
import { useFoodSearch } from '../hooks/useFoodSearch';
import type { SearchFood } from '../services/food.service';
import type { Meal } from '@/shared/types/database.types';

interface MealSearchTabProps {
  mealType: Meal['meal_type'];
  onSaved: () => void;
}

export function MealSearchTab({ mealType, onSaved }: MealSearchTabProps) {
  const search = useFoodSearch(mealType, onSaved);

  if (search.selected) {
    return (
      <Stack spacing={2.5} sx={{ pt: 1 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {search.selected.name}
          </Typography>
          {search.selected.brand && (
            <Typography variant="caption" color="text.secondary">
              {search.selected.brand}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1.5}>
          <TextField
            label="Qty"
            type="number"
            inputMode="decimal"
            value={search.quantity}
            onChange={(e) => search.setQuantity(e.target.value)}
            sx={{ maxWidth: 110 }}
            autoFocus
          />
          <TextField
            select
            label="Measure"
            fullWidth
            value={search.measure?.label ?? ''}
            onChange={(e) => {
              const next = search.measures.find((m) => m.label === e.target.value);
              if (next) search.chooseMeasure(next);
            }}
          >
            {search.measures.map((m) => (
              <MenuItem key={m.label} value={m.label}>
                {m.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {search.macros && (
          <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {search.macros.calories} kcal
            </Typography>
            <Typography variant="body2" color="text.secondary">
              P {search.macros.protein}g · C {search.macros.carbs}g · F {search.macros.fat}g ·{' '}
              {Math.round(search.grams)} g
            </Typography>
          </Box>
        )}

        {search.error && <Alert severity="error">{search.error}</Alert>}

        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
          <Button color="inherit" onClick={search.clearSelection} disabled={search.saving}>
            Back
          </Button>
          <AppButton onClick={() => void search.save()} disabled={search.saving}>
            {search.saving ? 'Adding…' : 'Add'}
          </AppButton>
        </Stack>
      </Stack>
    );
  }

  const showRecents = search.query.trim().length < 2;
  const list = showRecents ? search.recents : search.results;

  return (
    <Stack spacing={1.5} sx={{ pt: 1 }}>
      <TextField
        placeholder="Search foods (e.g. arepa)"
        fullWidth
        value={search.query}
        onChange={(e) => search.setQuery(e.target.value)}
        autoFocus
      />

      {search.status === 'searching' && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
          <CircularProgress size={22} />
        </Box>
      )}

      {showRecents && search.recents.length > 0 && (
        <Typography variant="overline" color="text.secondary">
          Recent
        </Typography>
      )}

      <Stack sx={{ maxHeight: 320, overflowY: 'auto' }}>
        {list.map((food: SearchFood) => (
          <Box
            key={`${food.externalId}-${food.name}`}
            role="button"
            tabIndex={0}
            onClick={() => search.select(food)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && search.select(food)}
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
              {food.brand && (
                <Typography variant="caption" color="text.secondary" noWrap>
                  {food.brand}
                </Typography>
              )}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              {Math.round(food.per100.calories)} kcal/100g
            </Typography>
          </Box>
        ))}
      </Stack>
    </Stack>
  );
}
