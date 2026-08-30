export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          age: number | null;
          weight: number | null;
          height: number | null;
          goal: 'lose' | 'maintain' | 'gain' | null;
          days_per_week: number | null;
          experience: 'beginner' | 'intermediate' | 'advanced' | null;
          sex: 'male' | 'female' | null;
          target_weight: number | null;
          weekly_rate: number;
          onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          age?: number | null;
          weight?: number | null;
          height?: number | null;
          goal?: 'lose' | 'maintain' | 'gain' | null;
          days_per_week?: number | null;
          experience?: 'beginner' | 'intermediate' | 'advanced' | null;
          sex?: 'male' | 'female' | null;
          target_weight?: number | null;
          weekly_rate?: number;
          onboarded?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          age?: number | null;
          weight?: number | null;
          height?: number | null;
          goal?: 'lose' | 'maintain' | 'gain' | null;
          days_per_week?: number | null;
          experience?: 'beginner' | 'intermediate' | 'advanced' | null;
          sex?: 'male' | 'female' | null;
          target_weight?: number | null;
          weekly_rate?: number;
          onboarded?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      workouts: {
        Row: {
          id: string;
          user_id: string;
          routine: WorkoutRoutine;
          generated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          routine: WorkoutRoutine;
          generated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          routine?: WorkoutRoutine;
          generated_at?: string;
        };
        Relationships: [];
      };
      workout_logs: {
        Row: {
          id: string;
          user_id: string;
          workout_id: string;
          exercise_name: string;
          completed: boolean;
          logged_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workout_id: string;
          exercise_name: string;
          completed?: boolean;
          logged_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          workout_id?: string;
          exercise_name?: string;
          completed?: boolean;
          logged_at?: string;
        };
        Relationships: [];
      };
      meals: {
        Row: {
          id: string;
          user_id: string;
          image_url: string | null;
          calories: number | null;
          protein: number | null;
          carbs: number | null;
          fat: number | null;
          items: string[] | null;
          leftovers_image_url: string | null;
          actual_calories: number | null;
          actual_protein: number | null;
          actual_carbs: number | null;
          actual_fat: number | null;
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          image_url?: string | null;
          calories?: number | null;
          protein?: number | null;
          carbs?: number | null;
          fat?: number | null;
          items?: string[] | null;
          leftovers_image_url?: string | null;
          actual_calories?: number | null;
          actual_protein?: number | null;
          actual_carbs?: number | null;
          actual_fat?: number | null;
          meal_type?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          image_url?: string | null;
          calories?: number | null;
          protein?: number | null;
          carbs?: number | null;
          fat?: number | null;
          items?: string[] | null;
          leftovers_image_url?: string | null;
          actual_calories?: number | null;
          actual_protein?: number | null;
          actual_carbs?: number | null;
          actual_fat?: number | null;
          meal_type?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
        };
        Relationships: [];
      };
      activity: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          steps: number;
          active_kcal: number;
          total_kcal: number;
          resting_heart_rate: number | null;
          avg_heart_rate: number | null;
          source: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          steps?: number;
          active_kcal?: number;
          total_kcal?: number;
          resting_heart_rate?: number | null;
          avg_heart_rate?: number | null;
          source?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          steps?: number;
          active_kcal?: number;
          total_kcal?: number;
          resting_heart_rate?: number | null;
          avg_heart_rate?: number | null;
          source?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      exercise_sessions: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          type: string | null;
          started_at: string | null;
          duration_min: number | null;
          calories: number | null;
          avg_heart_rate: number | null;
          source: string;
          external_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          type?: string | null;
          started_at?: string | null;
          duration_min?: number | null;
          calories?: number | null;
          avg_heart_rate?: number | null;
          source?: string;
          external_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          type?: string | null;
          started_at?: string | null;
          duration_min?: number | null;
          calories?: number | null;
          avg_heart_rate?: number | null;
          source?: string;
          external_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      oauth_states: {
        Row: { state: string; user_id: string; created_at: string };
        Insert: { state: string; user_id: string; created_at?: string };
        Update: { state?: string; user_id?: string; created_at?: string };
        Relationships: [];
      };
      google_health_tokens: {
        Row: { user_id: string; refresh_token: string; updated_at: string };
        Insert: { user_id: string; refresh_token: string; updated_at?: string };
        Update: { user_id?: string; refresh_token?: string; updated_at?: string };
        Relationships: [];
      };
      foods: {
        Row: {
          id: string;
          user_id: string;
          external_id: string;
          source: string;
          name: string;
          brand: string | null;
          serving_desc: string | null;
          calories: number | null;
          protein: number | null;
          carbs: number | null;
          fat: number | null;
          last_used: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          external_id: string;
          source?: string;
          name: string;
          brand?: string | null;
          serving_desc?: string | null;
          calories?: number | null;
          protein?: number | null;
          carbs?: number | null;
          fat?: number | null;
          last_used?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          external_id?: string;
          source?: string;
          name?: string;
          brand?: string | null;
          serving_desc?: string | null;
          calories?: number | null;
          protein?: number | null;
          carbs?: number | null;
          fat?: number | null;
          last_used?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      weight_logs: {
        Row: {
          id: string;
          user_id: string;
          weight: number;
          date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          weight: number;
          date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          weight?: number;
          date?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'weight_logs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

/* ── Domain types referenced by JSONB columns ── */

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutRoutine {
  routine: WorkoutDay[];
}

/* ── Convenience aliases ── */

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export type Workout = Database['public']['Tables']['workouts']['Row'];
export type WorkoutInsert = Database['public']['Tables']['workouts']['Insert'];

export type WorkoutLog = Database['public']['Tables']['workout_logs']['Row'];
export type WorkoutLogInsert = Database['public']['Tables']['workout_logs']['Insert'];

export type Meal = Database['public']['Tables']['meals']['Row'];
export type MealInsert = Database['public']['Tables']['meals']['Insert'];
export type MealUpdate = Database['public']['Tables']['meals']['Update'];

export type Activity = Database['public']['Tables']['activity']['Row'];
export type ExerciseSession = Database['public']['Tables']['exercise_sessions']['Row'];
export type Food = Database['public']['Tables']['foods']['Row'];
