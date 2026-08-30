import { supabase } from '@/lib/supabase';
import { mealAnalysisSchema, type MealAnalysis } from '../domain/meal.schema';

interface AnalyzeMealInput {
  imageBase64: string;
  mimeType: string;
  context?: string;
}

export const mealAnalyzerService = {
  async analyze({ imageBase64, mimeType, context }: AnalyzeMealInput): Promise<MealAnalysis> {
    const { data, error } = await supabase.functions.invoke('analyze-meal', {
      body: { image: imageBase64, mimeType, context },
    });
    if (error) throw error;
    return mealAnalysisSchema.parse(data);
  },
};
