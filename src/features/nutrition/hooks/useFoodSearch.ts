import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '@/features/auth';
import { foodService, macrosForGrams, foodToSearchFood, type SearchFood } from '../services/food.service';
import { measuresFor, type Measure } from '../domain/portions';
import { mealService } from '../services/meal.service';
import { useMealsStore } from './useMeals';
import type { Food, Meal } from '@/shared/types/database.types';

type SearchStatus = 'idle' | 'searching' | 'error';

export function useFoodSearch(mealType: Meal['meal_type'], onSaved: () => void) {
  const userId = useAuthStore((s) => s.user?.id);
  const addMeal = useMealsStore((s) => s.addMeal);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchFood[]>([]);
  const [recents, setRecents] = useState<Food[]>([]);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [selected, setSelected] = useState<SearchFood | null>(null);
  const [measure, setMeasure] = useState<Measure | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    foodService
      .listRecents(userId)
      .then(setRecents)
      .catch(() => setRecents([]));
  }, [userId]);

  const runSearch = useCallback(async (term: string) => {
    setStatus('searching');
    setError(null);
    try {
      setResults(await foodService.search(term));
      setStatus('idle');
    } catch {
      setStatus('error');
      setError('Search failed');
    }
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) return;
    const timer = setTimeout(() => void runSearch(query), 400);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  const measures = selected ? measuresFor(selected.serving) : [];
  const grams = measure ? measure.grams * (Number(quantity) || 0) : 0;
  const macros = selected && grams > 0 ? macrosForGrams(selected.per100, grams) : null;

  const select = (food: SearchFood) => {
    const options = measuresFor(food.serving);
    setSelected(food);
    setMeasure(options[0]);
    setQuantity(String(options[0].defaultQuantity));
  };

  const chooseMeasure = (next: Measure) => {
    setMeasure(next);
    setQuantity(String(next.defaultQuantity));
  };

  const save = async () => {
    if (!userId || !selected || grams <= 0) return;
    setSaving(true);
    setError(null);
    try {
      const computed = macrosForGrams(selected.per100, grams);
      const meal = await mealService.create(userId, { ...computed, items: [selected.name] }, mealType);
      addMeal(meal);
      void foodService.cache(userId, selected).catch(() => undefined);
      onSaved();
    } catch {
      setError('Could not save the meal');
      setSaving(false);
    }
  };

  return {
    query,
    setQuery,
    results,
    recents: recents.map(foodToSearchFood),
    status,
    selected,
    select,
    clearSelection: () => setSelected(null),
    measures,
    measure,
    chooseMeasure,
    quantity,
    setQuantity,
    grams,
    macros,
    save,
    saving,
    error,
  };
}
