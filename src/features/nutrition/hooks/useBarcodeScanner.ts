import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import type { Meal } from '@/shared/types/database.types';
import { useAuthStore } from '@/features/auth';
import { foodService, macrosForGrams, type SearchFood } from '../services/food.service';
import { measuresFor, type Measure } from '../domain/portions';
import { mealService } from '../services/meal.service';
import { useMealsStore } from './useMeals';

type ScanStatus = 'idle' | 'scanning' | 'looking-up' | 'found' | 'not-found' | 'error';

export function useBarcodeScanner(mealType: Meal['meal_type'], onSaved: () => void) {
  const userId = useAuthStore((s) => s.user?.id);
  const addMeal = useMealsStore((s) => s.addMeal);

  const [status, setStatus] = useState<ScanStatus>('idle');
  const [food, setFood] = useState<SearchFood | null>(null);
  const [measure, setMeasure] = useState<Measure | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const handledRef = useRef(false);
  const originalWarnRef = useRef<typeof console.warn | null>(null);

  const stopScanner = useCallback(() => {
    try {
      controlsRef.current?.stop();
    } catch {
      // Ignore cleanup errors.
    }
    controlsRef.current = null;
    handledRef.current = false;

    // Restore console.warn if we patched it.
    if (originalWarnRef.current) {
      console.warn = originalWarnRef.current;
      originalWarnRef.current = null;
    }
  }, []);

  const startScanner = useCallback(async () => {
    stopScanner();
    setStatus('scanning');
    setFood(null);
    setError(null);
    handledRef.current = false;

    const video = videoRef.current;
    if (!video) {
      setStatus('error');
      setError('Video element not available.');
      return;
    }

    try {
      // Suppress noisy zxing warnings (NotFoundException, ChecksumException, etc.)
      // that fire on every frame without a readable barcode.
      if (!originalWarnRef.current) {
        originalWarnRef.current = console.warn.bind(console);
        const orig = originalWarnRef.current;
        console.warn = (...args: unknown[]) => {
          const msg = String(args[0] ?? '');
          if (msg.includes('Exception') && msg.includes('from reader')) return;
          orig(...args);
        };
      }

      // Scan every 300ms instead of every frame.
      const reader = new BrowserMultiFormatReader(undefined, { delayBetweenScanAttempts: 300 });

      const controls = await reader.decodeFromVideoDevice(
        undefined, // use default camera (rear)
        video,
        async (result, _err, ctrls) => {
          if (!result || handledRef.current) return;
          handledRef.current = true;

          ctrls.stop();
          controlsRef.current = null;
          setStatus('looking-up');

          const barcode = result.getText();
          try {
            const found = await foodService.lookupBarcode(barcode);
            if (found) {
              const options = measuresFor(found.serving);
              setFood(found);
              setMeasure(options[0]);
              setQuantity(String(options[0].defaultQuantity));
              setStatus('found');
            } else {
              setStatus('not-found');
              setError(`No product found for barcode ${barcode}`);
            }
          } catch {
            setStatus('error');
            setError('Lookup failed. Try again.');
          }
        },
      );

      controlsRef.current = controls;

      // Request continuous autofocus for sharper reads on mobile.
      try {
        const stream = video.srcObject as MediaStream | null;
        const track = stream?.getVideoTracks()[0];
        if (track) {
          const capabilities = track.getCapabilities?.() as Record<string, unknown> | undefined;
          const focusModes = capabilities?.focusMode as string[] | undefined;
          if (focusModes?.includes('continuous')) {
            await track.applyConstraints({
              advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet],
            });
          }
        }
      } catch {
        // Focus constraint not supported — still works, just without forced autofocus.
      }
    } catch {
      setStatus('error');
      setError('Could not access the camera. Check permissions.');
    }
  }, [stopScanner]);

  // Cleanup on unmount.
  useEffect(() => {
    return () => stopScanner();
  }, [stopScanner]);

  const measures = food ? measuresFor(food.serving) : [];
  const grams = measure ? measure.grams * (Number(quantity) || 0) : 0;
  const macros = food && grams > 0 ? macrosForGrams(food.per100, grams) : null;

  const chooseMeasure = (next: Measure) => {
    setMeasure(next);
    setQuantity(String(next.defaultQuantity));
  };

  const save = async () => {
    if (!userId || !food || grams <= 0) return;
    setSaving(true);
    setError(null);
    try {
      const computed = macrosForGrams(food.per100, grams);
      const meal = await mealService.create(userId, { ...computed, items: [food.name] }, mealType);
      addMeal(meal);
      void foodService.cache(userId, food).catch(() => undefined);
      onSaved();
    } catch {
      setError('Could not save the meal');
      setSaving(false);
    }
  };

  const reset = useCallback(() => {
    stopScanner();
    setStatus('idle');
    setFood(null);
    setMeasure(null);
    setQuantity('1');
    setSaving(false);
    setError(null);
  }, [stopScanner]);

  return {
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
  };
}
