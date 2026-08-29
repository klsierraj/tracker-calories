# FitMe — Product Requirements Document (MVP)

## Project Context

**FitMe** is an AI-powered fitness and nutrition progressive web application (PWA). It uses AI to generate highly personalized workout routines and uses Multimodal AI (Vision) to extract macronutrients from meal photos. The goal is to build an impressive, high-performance MVP in under 48 hours for a technical interview.

## Target User

Health-conscious individuals (18–45) who want a personalized fitness plan without hiring a trainer, and want effortless macro tracking via photos instead of manual logging.

---

## Feature Breakdown

### 1. [Core] Supabase & Infrastructure Setup
- Initialize Supabase client with typed configuration
- Auth scaffolding (email/password, Google OAuth)
- Database schema: `profiles`, `workouts`, `workout_logs`, `meals`
- Auto-generated TypeScript types from Supabase schema
- Row Level Security (RLS) policies

### 2. [Core] FDD Architecture & MUI Theme
- `src/features/` directory structure with domain isolation
- MUI `createTheme` with custom palette, typography, dark mode
- Base stateless UI components: `Button`, `Card`, `Skeleton`, `Layout`
- Shared types and utilities in `src/shared/`

### 3. [Feature: Onboarding] Profile Wizard
- Multi-step MUI `Stepper` form
- Fields: Age, Weight (kg/lb), Height, Fitness Goal (lose/maintain/gain), Days per Week, Experience Level
- Validated with React Hook Form + Zod
- All logic isolated in `useOnboarding` hook
- Persists profile to Supabase `profiles` table on completion

### 4. [Feature: Workouts] AI Generator Logic
- Supabase Edge Function or client-side service
- Sends user profile to Google Gemini API
- Prompt engineering for structured JSON output:
  ```json
  {
    "routine": [
      {
        "day": "Monday",
        "focus": "Upper Body",
        "exercises": [
          { "name": "Bench Press", "sets": 4, "reps": "8-10", "rest": "90s" }
        ]
      }
    ]
  }
  ```
- Caches generated routine in Supabase

### 5. [Feature: Workouts] Routine Dashboard & Optimistic Tracking
- Dumb components: `DayCard`, `ExerciseRow`, `ProgressRing`
- Smart hook: `useWorkoutTracker` handles state, optimistic check-off, Supabase sync
- Users can mark exercises as complete; UI updates instantly, syncs in background
- Weekly progress visualization

### 6. [Feature: Nutrition] AI Vision Capture
- Native camera input: `<input type="file" accept="image/*" capture="environment">`
- Sends photo to Gemini Vision API
- Extracts structured macros:
  ```json
  { "calories": 520, "protein": 35, "carbs": 60, "fat": 12, "items": ["grilled chicken", "rice", "broccoli"] }
  ```
- Displays results in a `MacroCard` component
- Saves to Supabase `meals` table

### 7. [Feature: Nutrition] Leftovers Recalculation
- Second photo capture of remaining food
- Gemini estimates percentage consumed vs. remaining
- Calculates delta and updates `meals` record with actual consumed macros
- Shows before/after comparison UI

---

## Non-Functional Requirements

| Requirement | Target |
|---|---|
| Lighthouse Performance | > 90 |
| First Contentful Paint | < 1.5s |
| PWA Score | 100 |
| TypeScript Strict Mode | Enabled |
| Bundle Size | < 200KB initial |
| Offline Support | Service Worker caching for workout data |

## Database Schema (Supabase Postgres)

```sql
-- profiles
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
age INTEGER NOT NULL,
weight DECIMAL NOT NULL,
height DECIMAL,
goal TEXT CHECK (goal IN ('lose', 'maintain', 'gain')),
days_per_week INTEGER CHECK (days_per_week BETWEEN 1 AND 7),
experience TEXT CHECK (experience IN ('beginner', 'intermediate', 'advanced')),
created_at TIMESTAMPTZ DEFAULT now(),
updated_at TIMESTAMPTZ DEFAULT now()

-- workouts
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
routine JSONB NOT NULL,
generated_at TIMESTAMPTZ DEFAULT now()

-- workout_logs
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
workout_id UUID REFERENCES workouts(id),
exercise_name TEXT NOT NULL,
completed BOOLEAN DEFAULT false,
logged_at TIMESTAMPTZ DEFAULT now()

-- meals
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
image_url TEXT,
calories DECIMAL,
protein DECIMAL,
carbs DECIMAL,
fat DECIMAL,
items TEXT[],
leftovers_image_url TEXT,
actual_calories DECIMAL,
actual_protein DECIMAL,
actual_carbs DECIMAL,
actual_fat DECIMAL,
created_at TIMESTAMPTZ DEFAULT now()
```
