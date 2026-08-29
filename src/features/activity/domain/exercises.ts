export interface ExerciseType {
  name: string;
  emoji: string;
  met: number;
}

export const EXERCISE_TYPES: ExerciseType[] = [
  { name: 'Running', emoji: '🏃', met: 7.5 },
  { name: 'Cycling', emoji: '🚴', met: 5.5 },
  { name: 'Stationary bike', emoji: '🚲', met: 4.5 },
  { name: 'Elliptical', emoji: '🚲', met: 5 },
  { name: 'Weights / machines', emoji: '🏋️', met: 4.5 },
  { name: 'HIIT', emoji: '🔥', met: 9 },
  { name: 'Dancing', emoji: '💃', met: 5.7 },
  { name: 'Yoga', emoji: '🧘', met: 2.5 },
  { name: 'Swimming', emoji: '🏊', met: 5.5 },
  { name: 'Soccer', emoji: '⚽', met: 6.5 },
  { name: 'Walking', emoji: '🚶', met: 3.5 },
  { name: 'Basketball', emoji: '🏀', met: 6.5 },
  { name: 'Tennis', emoji: '🎾', met: 7 },
  { name: 'Jump rope', emoji: '🤸', met: 11 },
];

export function caloriesForExercise(met: number, weightKg: number, durationMin: number): number {
  return Math.round(met * weightKg * (durationMin / 60));
}
