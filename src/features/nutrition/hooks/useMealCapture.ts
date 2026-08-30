import { useCallback, useState, useEffect } from 'react';
import { useAuthStore } from '@/features/auth';
import { mealAnalyzerService } from '../services/mealAnalyzer.service';
import { mealService } from '../services/meal.service';
import { foodService } from '../services/food.service';
import { useMealsStore } from './useMeals';
import type { MealAnalysis } from '../domain/meal.schema';
import type { Food, Meal } from '@/shared/types/database.types';

export type CaptureStatus = 'idle' | 'analyzing' | 'ready' | 'saving' | 'error';

async function fileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function useMealCapture(mealType: Meal['meal_type'], onSaved: () => void) {
  const userId = useAuthStore((s) => s.user?.id);
  const addMeal = useMealsStore((s) => s.addMeal);

  const [status, setStatus] = useState<CaptureStatus>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recents, setRecents] = useState<Food[]>([]);

  useEffect(() => {
    if (!userId) return;
    foodService
      .listRecents(userId, 'ai_vision')
      .then(setRecents)
      .catch(() => setRecents([]));
  }, [userId]);

  const selectRecent = (food: Food) => {
    setError(null);
    setPreview(null);
    setAnalysis({
      calories: Number(food.calories) || 0,
      protein: Number(food.protein) || 0,
      carbs: Number(food.carbs) || 0,
      fat: Number(food.fat) || 0,
      items: [food.name], // Fallback items to the food name
    });
    setStatus('ready');
  };

  const analyze = async (file: File, context?: string) => {
    setError(null);
    setStatus('analyzing');
    setPreview(URL.createObjectURL(file));
    try {
      const imageBase64 = await fileToBase64(file);
      const result = await mealAnalyzerService.analyze({
        imageBase64,
        mimeType: file.type || 'image/jpeg',
        context,
      });
      setAnalysis(result);
      setStatus('ready');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze the photo');
      setStatus('error');
    }
  };

  const save = async () => {
    if (!userId || !analysis) return;
    setStatus('saving');
    try {
      const meal = await mealService.create(userId, analysis, mealType);
      addMeal(meal);
      void foodService.cacheAI(userId, analysis).catch(() => undefined);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the meal');
      setStatus('error');
    }
  };

  const reset = useCallback(() => {
    setStatus('idle');
    setPreview(null);
    setAnalysis(null);
    setError(null);
  }, []);

  return { status, preview, analysis, error, recents, analyze, selectRecent, save, reset };
}
