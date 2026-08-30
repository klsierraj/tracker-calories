import { supabase } from '@/lib/supabase';
import type { Food } from '@/shared/types/database.types';
import type { MealAnalysis } from '../domain/meal.schema';

export interface FoodMacros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SearchFood {
  externalId: string;
  name: string;
  brand: string | null;
  serving: number | null;
  per100: FoodMacros;
}

interface OffProduct {
  code?: string | number;
  product_name?: string;
  brands?: string | string[];
  serving_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
}

function brandLabel(brands: string | string[] | undefined): string | null {
  if (Array.isArray(brands)) return brands.join(', ') || null;
  return brands || null;
}

function num(value: number | string | undefined): number {
  return Number(value) || 0;
}

export const foodService = {
  async search(query: string): Promise<SearchFood[]> {
    const { data, error } = await supabase.functions.invoke('food-search', { body: { q: query } });
    if (error) throw error;

    return ((data as { hits?: OffProduct[] }).hits ?? [])
      .filter((p) => p.product_name && p.nutriments?.['energy-kcal_100g'] != null)
      .map((p) => ({
        externalId: String(p.code),
        name: p.product_name as string,
        brand: brandLabel(p.brands),
        serving: p.serving_quantity != null ? Number(p.serving_quantity) || null : null,
        per100: {
          calories: num(p.nutriments!['energy-kcal_100g']),
          protein: num(p.nutriments!['proteins_100g']),
          carbs: num(p.nutriments!['carbohydrates_100g']),
          fat: num(p.nutriments!['fat_100g']),
        },
      }));
  },

  async listRecents(userId: string, source?: string): Promise<Food[]> {
    let query = supabase
      .from('foods')
      .select('*')
      .eq('user_id', userId)
      .order('last_used', { ascending: false })
      .limit(15);
      
    if (source) {
      query = query.eq('source', source);
    } else {
      query = query.neq('source', 'ai_vision'); // Default backward compatibility
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },

  async cache(userId: string, food: SearchFood): Promise<void> {
    await supabase.from('foods').upsert(
      {
        user_id: userId,
        external_id: food.externalId,
        source: 'openfoodfacts',
        name: food.name,
        brand: food.brand,
        serving_desc: 'per 100g',
        calories: food.per100.calories,
        protein: food.per100.protein,
        carbs: food.per100.carbs,
        fat: food.per100.fat,
        last_used: new Date().toISOString(),
      },
      { onConflict: 'user_id,external_id,serving_desc' },
    );
  },

  async cacheAI(userId: string, analysis: MealAnalysis): Promise<void> {
    const title = analysis.items.join(', ').substring(0, 50);
    const externalId = analysis.items.join('-').toLowerCase().replace(/[^a-z0-9-]/g, '').substring(0, 100);

    await supabase.from('foods').upsert(
      {
        user_id: userId,
        external_id: `ai_${externalId}`,
        source: 'ai_vision',
        name: title || 'AI Scanned Meal',
        brand: null,
        serving_desc: '1 plate',
        calories: analysis.calories,
        protein: analysis.protein,
        carbs: analysis.carbs,
        fat: analysis.fat,
        last_used: new Date().toISOString(),
      },
      { onConflict: 'user_id,external_id,serving_desc' },
    );
  },

  async lookupBarcode(barcode: string): Promise<SearchFood | null> {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
      { headers: { 'User-Agent': 'FitMe/1.0 (fitme fitness app)' } },
    );
    if (!res.ok) return null;

    const json = await res.json();
    if (json.status !== 1 || !json.product) return null;

    const p = json.product as OffProduct;
    if (!p.product_name || !p.nutriments?.['energy-kcal_100g']) return null;

    return {
      externalId: String(p.code ?? barcode),
      name: p.product_name,
      brand: brandLabel(p.brands),
      serving: p.serving_quantity != null ? Number(p.serving_quantity) || null : null,
      per100: {
        calories: num(p.nutriments!['energy-kcal_100g']),
        protein: num(p.nutriments!['proteins_100g']),
        carbs: num(p.nutriments!['carbohydrates_100g']),
        fat: num(p.nutriments!['fat_100g']),
      },
    };
  },
};

export function macrosForGrams(per100: FoodMacros, grams: number): FoodMacros {
  const factor = grams / 100;
  return {
    calories: Math.round(per100.calories * factor),
    protein: Math.round(per100.protein * factor),
    carbs: Math.round(per100.carbs * factor),
    fat: Math.round(per100.fat * factor),
  };
}

export function foodToSearchFood(food: Food): SearchFood {
  return {
    externalId: food.external_id,
    name: food.name,
    brand: food.brand,
    serving: null,
    per100: {
      calories: Number(food.calories) || 0,
      protein: Number(food.protein) || 0,
      carbs: Number(food.carbs) || 0,
      fat: Number(food.fat) || 0,
    },
  };
}
