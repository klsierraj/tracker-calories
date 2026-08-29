export interface Measure {
  label: string;
  grams: number;
  defaultQuantity: number;
}

export const BASE_MEASURES: Measure[] = [
  { label: 'Grams', grams: 1, defaultQuantity: 100 },
  { label: 'Palm', grams: 90, defaultQuantity: 1 },
  { label: 'Fist', grams: 120, defaultQuantity: 1 },
  { label: 'Cupped hand', grams: 40, defaultQuantity: 1 },
  { label: 'Glass', grams: 250, defaultQuantity: 1 },
  { label: 'Cup', grams: 240, defaultQuantity: 1 },
  { label: 'Tablespoon', grams: 15, defaultQuantity: 1 },
  { label: 'Teaspoon', grams: 5, defaultQuantity: 1 },
];

export function measuresFor(servingGrams: number | null): Measure[] {
  if (!servingGrams || servingGrams <= 0) return BASE_MEASURES;
  return [{ label: `Serving (${Math.round(servingGrams)} g)`, grams: servingGrams, defaultQuantity: 1 }, ...BASE_MEASURES];
}
