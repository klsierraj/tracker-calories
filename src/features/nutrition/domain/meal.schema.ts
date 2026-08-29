import { z } from 'zod';

export const mealAnalysisSchema = z.object({
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative(),
  carbs: z.number().nonnegative(),
  fat: z.number().nonnegative(),
  items: z.array(z.string()),
});

export type MealAnalysis = z.infer<typeof mealAnalysisSchema>;
