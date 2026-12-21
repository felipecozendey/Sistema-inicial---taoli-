-- Consolidated schema rebuild (mirror of supabase/migrations/20260709195613..20261006170000)
-- Rebuild from empty public schema, in dependency order. All statements idempotent.

-- ============================================================
-- 1. DECKS & FLASHCARDS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '📚',
  color TEXT NOT NULL DEFAULT '#1CB0F6',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id UUID REFERENCES public.decks(id) ON DELETE CASCADE NOT NULL,
  note_id UUID,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  next_review_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  interval INTEGER NOT NULL DEFAULT 0,
  ease_factor REAL NOT NULL DEFAULT 2.5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_flashcards_deck_id ON public.flashcards(deck_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_next_review ON public.flashcards(next_review_date);

ALTER TABLE public.decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "decks_select" ON public.decks;
CREATE POLICY "decks_select" ON public.decks FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "decks_insert" ON public.decks;
CREATE POLICY "decks_insert" ON public.decks FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "decks_update" ON public.decks;
CREATE POLICY "decks_update" ON public.decks FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "decks_delete" ON public.decks;
CREATE POLICY "decks_delete" ON public.decks FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "flashcards_select" ON public.flashcards;
CREATE POLICY "flashcards_select" ON public.flashcards FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "flashcards_insert" ON public.flashcards;
CREATE POLICY "flashcards_insert" ON public.flashcards FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "flashcards_update" ON public.flashcards;
CREATE POLICY "flashcards_update" ON public.flashcards FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "flashcards_delete" ON public.flashcards;
CREATE POLICY "flashcards_delete" ON public.flashcards FOR DELETE TO authenticated USING (true);

-- ============================================================
-- 2. TASKS & HABITS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'task' CHECK (type IN ('task', 'habit')),
  completed BOOLEAN NOT NULL DEFAULT false,
  date DATE,
  time TEXT,
  days_of_week INTEGER[] DEFAULT '{}',
  frequency TEXT,
  tags TEXT[] DEFAULT '{}',
  tag_ids UUID[] DEFAULT '{}',
  notes TEXT,
  recurrence TEXT,
  priority TEXT DEFAULT 'media' CHECK (priority IN ('baixa', 'media', 'alta')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '✅',
  frequency TEXT NOT NULL DEFAULT 'daily',
  days_of_week INTEGER[] DEFAULT '{}',
  reminder_time TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_select_own_tasks" ON public.tasks;
CREATE POLICY "users_select_own_tasks" ON public.tasks FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_insert_own_tasks" ON public.tasks;
CREATE POLICY "users_insert_own_tasks" ON public.tasks FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_update_own_tasks" ON public.tasks;
CREATE POLICY "users_update_own_tasks" ON public.tasks FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_delete_own_tasks" ON public.tasks;
CREATE POLICY "users_delete_own_tasks" ON public.tasks FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_select_own_habits" ON public.habits;
CREATE POLICY "users_select_own_habits" ON public.habits FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_insert_own_habits" ON public.habits;
CREATE POLICY "users_insert_own_habits" ON public.habits FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_update_own_habits" ON public.habits;
CREATE POLICY "users_update_own_habits" ON public.habits FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_delete_own_habits" ON public.habits;
CREATE POLICY "users_delete_own_habits" ON public.habits FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 3. PROFILES (shared across all users)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT,
  avatar_url TEXT,
  bio TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'master')),
  is_admin BOOLEAN NOT NULL DEFAULT false,
  is_professional BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_select_own_profile" ON public.profiles;
CREATE POLICY "users_select_own_profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "users_insert_own_profile" ON public.profiles;
CREATE POLICY "users_insert_own_profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
CREATE POLICY "users_update_own_profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "users_delete_own_profile" ON public.profiles;
CREATE POLICY "users_delete_own_profile" ON public.profiles FOR DELETE TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 4. NOTE REFERENCES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.note_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_note_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  target_note_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.note_references ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "note_references_select" ON public.note_references;
CREATE POLICY "note_references_select" ON public.note_references FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "note_references_insert" ON public.note_references;
CREATE POLICY "note_references_insert" ON public.note_references FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "note_references_update" ON public.note_references;
CREATE POLICY "note_references_update" ON public.note_references FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "note_references_delete" ON public.note_references;
CREATE POLICY "note_references_delete" ON public.note_references FOR DELETE TO authenticated USING (true);

-- ============================================================
-- 5. MEDIA BUCKET (storage)
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "media_select" ON storage.objects;
CREATE POLICY "media_select" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'media');

DROP POLICY IF EXISTS "media_insert" ON storage.objects;
CREATE POLICY "media_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media');

DROP POLICY IF EXISTS "media_update" ON storage.objects;
CREATE POLICY "media_update" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'media') WITH CHECK (bucket_id = 'media');

DROP POLICY IF EXISTS "media_delete" ON storage.objects;
CREATE POLICY "media_delete" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'media');

-- ============================================================
-- 6. HEALTH TABLES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.body_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  weight_kg NUMERIC,
  height_cm NUMERIC,
  body_fat_pct NUMERIC,
  muscle_mass_kg NUMERIC,
  bone_mass_kg NUMERIC,
  body_water_pct NUMERIC,
  visceral_fat NUMERIC,
  metabolic_age NUMERIC,
  basal_metabolism_kcal NUMERIC,
  waist_cm NUMERIC,
  chest_cm NUMERIC,
  hip_cm NUMERIC,
  abdomen_cm NUMERIC,
  arm_cm NUMERIC,
  forearm_cm NUMERIC,
  thigh_cm NUMERIC,
  calf_cm NUMERIC,
  neck_cm NUMERIC,
  shoulder_cm NUMERIC,
  glutes_cm NUMERIC,
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.body_metrics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "body_metrics_select" ON public.body_metrics;
CREATE POLICY "body_metrics_select" ON public.body_metrics FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "body_metrics_insert" ON public.body_metrics;
CREATE POLICY "body_metrics_insert" ON public.body_metrics FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "body_metrics_update" ON public.body_metrics;
CREATE POLICY "body_metrics_update" ON public.body_metrics FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "body_metrics_delete" ON public.body_metrics;
CREATE POLICY "body_metrics_delete" ON public.body_metrics FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 7. HEALTH REFACTOR: bowel / urine / excretions / vitals
-- ============================================================
CREATE TABLE IF NOT EXISTS public.bowel_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  bristol_type INTEGER,
  color TEXT,
  volume TEXT,
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.urine_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  color TEXT,
  frequency INTEGER,
  volume TEXT,
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vital_signs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  systolic INTEGER,
  diastolic INTEGER,
  heart_rate INTEGER,
  temperature NUMERIC,
  glucose NUMERIC,
  o2_saturation INTEGER,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bowel_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.urine_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vital_signs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bowel_logs_select" ON public.bowel_logs;
CREATE POLICY "bowel_logs_select" ON public.bowel_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "bowel_logs_insert" ON public.bowel_logs;
CREATE POLICY "bowel_logs_insert" ON public.bowel_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "bowel_logs_update" ON public.bowel_logs;
CREATE POLICY "bowel_logs_update" ON public.bowel_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "bowel_logs_delete" ON public.bowel_logs;
CREATE POLICY "bowel_logs_delete" ON public.bowel_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "urine_logs_select" ON public.urine_logs;
CREATE POLICY "urine_logs_select" ON public.urine_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "urine_logs_insert" ON public.urine_logs;
CREATE POLICY "urine_logs_insert" ON public.urine_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "urine_logs_update" ON public.urine_logs;
CREATE POLICY "urine_logs_update" ON public.urine_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "urine_logs_delete" ON public.urine_logs;
CREATE POLICY "urine_logs_delete" ON public.urine_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "vital_signs_select" ON public.vital_signs;
CREATE POLICY "vital_signs_select" ON public.vital_signs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "vital_signs_insert" ON public.vital_signs;
CREATE POLICY "vital_signs_insert" ON public.vital_signs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "vital_signs_update" ON public.vital_signs;
CREATE POLICY "vital_signs_update" ON public.vital_signs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "vital_signs_delete" ON public.vital_signs;
CREATE POLICY "vital_signs_delete" ON public.vital_signs FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 8. FINANCE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  is_recurring BOOLEAN NOT NULL DEFAULT false,
  is_fixed BOOLEAN NOT NULL DEFAULT false,
  subcategory TEXT,
  payment_method TEXT,
  installments INTEGER,
  account_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.finance_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  color TEXT NOT NULL DEFAULT '#8B5CF6',
  icon TEXT NOT NULL DEFAULT '📁',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "transactions_select" ON public.transactions;
CREATE POLICY "transactions_select" ON public.transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "transactions_insert" ON public.transactions;
CREATE POLICY "transactions_insert" ON public.transactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "transactions_update" ON public.transactions;
CREATE POLICY "transactions_update" ON public.transactions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "transactions_delete" ON public.transactions;
CREATE POLICY "transactions_delete" ON public.transactions FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "finance_categories_select" ON public.finance_categories;
CREATE POLICY "finance_categories_select" ON public.finance_categories FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "finance_categories_insert" ON public.finance_categories;
CREATE POLICY "finance_categories_insert" ON public.finance_categories FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "finance_categories_update" ON public.finance_categories;
CREATE POLICY "finance_categories_update" ON public.finance_categories FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "finance_categories_delete" ON public.finance_categories;
CREATE POLICY "finance_categories_delete" ON public.finance_categories FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 9. MENTAL HEALTH (mind)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.mind_journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mood TEXT,
  sadness TEXT,
  energy TEXT,
  sleep_quality TEXT,
  appetite TEXT,
  concentration TEXT,
  notes TEXT,
  journal_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mind_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  intensity INTEGER,
  event_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.mind_journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mind_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mind_journals_select" ON public.mind_journals;
CREATE POLICY "mind_journals_select" ON public.mind_journals FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "mind_journals_insert" ON public.mind_journals;
CREATE POLICY "mind_journals_insert" ON public.mind_journals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "mind_journals_update" ON public.mind_journals;
CREATE POLICY "mind_journals_update" ON public.mind_journals FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "mind_journals_delete" ON public.mind_journals;
CREATE POLICY "mind_journals_delete" ON public.mind_journals FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "mind_events_select" ON public.mind_events;
CREATE POLICY "mind_events_select" ON public.mind_events FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "mind_events_insert" ON public.mind_events;
CREATE POLICY "mind_events_insert" ON public.mind_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "mind_events_update" ON public.mind_events;
CREATE POLICY "mind_events_update" ON public.mind_events FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "mind_events_delete" ON public.mind_events;
CREATE POLICY "mind_events_delete" ON public.mind_events FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 10. WORKOUT
-- ============================================================
CREATE TABLE IF NOT EXISTS public.workout_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  plan_id UUID REFERENCES public.workout_plans(id) ON DELETE SET NULL,
  name TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workout_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES public.workout_sessions(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  sets INTEGER,
  reps INTEGER,
  weight_kg NUMERIC,
  notes TEXT,
  order_index INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.global_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  muscle_group TEXT NOT NULL,
  equipment TEXT,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_exercises ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "workout_plans_select" ON public.workout_plans;
CREATE POLICY "workout_plans_select" ON public.workout_plans FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "workout_plans_insert" ON public.workout_plans;
CREATE POLICY "workout_plans_insert" ON public.workout_plans FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "workout_plans_update" ON public.workout_plans;
CREATE POLICY "workout_plans_update" ON public.workout_plans FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "workout_plans_delete" ON public.workout_plans;
CREATE POLICY "workout_plans_delete" ON public.workout_plans FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "workout_sessions_select" ON public.workout_sessions;
CREATE POLICY "workout_sessions_select" ON public.workout_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "workout_sessions_insert" ON public.workout_sessions;
CREATE POLICY "workout_sessions_insert" ON public.workout_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "workout_sessions_update" ON public.workout_sessions;
CREATE POLICY "workout_sessions_update" ON public.workout_sessions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "workout_sessions_delete" ON public.workout_sessions;
CREATE POLICY "workout_sessions_delete" ON public.workout_sessions FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "workout_exercises_select" ON public.workout_exercises;
CREATE POLICY "workout_exercises_select" ON public.workout_exercises FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "workout_exercises_insert" ON public.workout_exercises;
CREATE POLICY "workout_exercises_insert" ON public.workout_exercises FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "workout_exercises_update" ON public.workout_exercises;
CREATE POLICY "workout_exercises_update" ON public.workout_exercises FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "workout_exercises_delete" ON public.workout_exercises;
CREATE POLICY "workout_exercises_delete" ON public.workout_exercises FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "global_exercises_select" ON public.global_exercises;
CREATE POLICY "global_exercises_select" ON public.global_exercises FOR SELECT TO authenticated USING (true);

-- ============================================================
-- 11. JIU-JITSU
-- ============================================================
CREATE TABLE IF NOT EXISTS public.jiu_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL DEFAULT '🥋',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.jiu_techniques (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.jiu_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.jiu_trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  training_date DATE NOT NULL DEFAULT CURRENT_DATE,
  duration_minutes INTEGER,
  intensity TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.jiu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jiu_techniques ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jiu_trainings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "jiu_categories_select" ON public.jiu_categories;
CREATE POLICY "jiu_categories_select" ON public.jiu_categories FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "jiu_categories_insert" ON public.jiu_categories;
CREATE POLICY "jiu_categories_insert" ON public.jiu_categories FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "jiu_categories_update" ON public.jiu_categories;
CREATE POLICY "jiu_categories_update" ON public.jiu_categories FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "jiu_categories_delete" ON public.jiu_categories;
CREATE POLICY "jiu_categories_delete" ON public.jiu_categories FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "jiu_techniques_select" ON public.jiu_techniques;
CREATE POLICY "jiu_techniques_select" ON public.jiu_techniques FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "jiu_techniques_insert" ON public.jiu_techniques;
CREATE POLICY "jiu_techniques_insert" ON public.jiu_techniques FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "jiu_techniques_update" ON public.jiu_techniques;
CREATE POLICY "jiu_techniques_update" ON public.jiu_techniques FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "jiu_techniques_delete" ON public.jiu_techniques;
CREATE POLICY "jiu_techniques_delete" ON public.jiu_techniques FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "jiu_trainings_select" ON public.jiu_trainings;
CREATE POLICY "jiu_trainings_select" ON public.jiu_trainings FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "jiu_trainings_insert" ON public.jiu_trainings;
CREATE POLICY "jiu_trainings_insert" ON public.jiu_trainings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "jiu_trainings_update" ON public.jiu_trainings;
CREATE POLICY "jiu_trainings_update" ON public.jiu_trainings FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "jiu_trainings_delete" ON public.jiu_trainings;
CREATE POLICY "jiu_trainings_delete" ON public.jiu_trainings FOR DELETE TO authenticated USING (auth.uid() = user_id);

INSERT INTO public.jiu_categories (name, slug, icon, order_index)
VALUES
  ('Guarda', 'guarda', '🛡️', 1),
  ('Passagem', 'passagem', '➡️', 2),
  ('Queda', 'queda', '⚡', 3),
  ('Dominância', 'dominancia', '🥋', 4),
  ('Finalização', 'finalizacao', '🏁', 5),
  ('Fuga', 'fuga', '🏃', 6)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 12. NUTRITION
-- ============================================================
CREATE TABLE IF NOT EXISTS public.foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand TEXT,
  category TEXT,
  serving_size NUMERIC DEFAULT 100,
  serving_unit TEXT DEFAULT 'g',
  calories NUMERIC NOT NULL DEFAULT 0,
  protein NUMERIC NOT NULL DEFAULT 0,
  carbs NUMERIC NOT NULL DEFAULT 0,
  fat NUMERIC NOT NULL DEFAULT 0,
  fiber NUMERIC DEFAULT 0,
  sodium NUMERIC DEFAULT 0,
  is_custom BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.custom_foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  category TEXT,
  serving_size NUMERIC DEFAULT 100,
  serving_unit TEXT DEFAULT 'g',
  calories NUMERIC NOT NULL DEFAULT 0,
  protein NUMERIC NOT NULL DEFAULT 0,
  carbs NUMERIC NOT NULL DEFAULT 0,
  fat NUMERIC NOT NULL DEFAULT 0,
  fiber NUMERIC DEFAULT 0,
  sodium NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.meal_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  meal_type TEXT NOT NULL,
  food_id UUID,
  food_name TEXT,
  quantity NUMERIC DEFAULT 1,
  unit TEXT DEFAULT 'g',
  calories NUMERIC DEFAULT 0,
  protein NUMERIC DEFAULT 0,
  carbs NUMERIC DEFAULT 0,
  fat NUMERIC DEFAULT 0,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "foods_select" ON public.foods;
CREATE POLICY "foods_select" ON public.foods FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "foods_insert" ON public.foods;
CREATE POLICY "foods_insert" ON public.foods FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
DROP POLICY IF EXISTS "foods_update" ON public.foods;
CREATE POLICY "foods_update" ON public.foods FOR UPDATE TO authenticated USING (auth.uid() = created_by) WITH CHECK (auth.uid() = created_by);
DROP POLICY IF EXISTS "foods_delete" ON public.foods;
CREATE POLICY "foods_delete" ON public.foods FOR DELETE TO authenticated USING (auth.uid() = created_by);

DROP POLICY IF EXISTS "custom_foods_select" ON public.custom_foods;
CREATE POLICY "custom_foods_select" ON public.custom_foods FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "custom_foods_insert" ON public.custom_foods;
CREATE POLICY "custom_foods_insert" ON public.custom_foods FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "custom_foods_update" ON public.custom_foods;
CREATE POLICY "custom_foods_update" ON public.custom_foods FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "custom_foods_delete" ON public.custom_foods;
CREATE POLICY "custom_foods_delete" ON public.custom_foods FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "meal_logs_select" ON public.meal_logs;
CREATE POLICY "meal_logs_select" ON public.meal_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "meal_logs_insert" ON public.meal_logs;
CREATE POLICY "meal_logs_insert" ON public.meal_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "meal_logs_update" ON public.meal_logs;
CREATE POLICY "meal_logs_update" ON public.meal_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "meal_logs_delete" ON public.meal_logs;
CREATE POLICY "meal_logs_delete" ON public.meal_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 13. METABOLIC LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.metabolic_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity TEXT NOT NULL,
  duration_minutes INTEGER,
  intensity TEXT,
  calories_burned NUMERIC,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.metabolic_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "metabolic_logs_select" ON public.metabolic_logs;
CREATE POLICY "metabolic_logs_select" ON public.metabolic_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "metabolic_logs_insert" ON public.metabolic_logs;
CREATE POLICY "metabolic_logs_insert" ON public.metabolic_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "metabolic_logs_update" ON public.metabolic_logs;
CREATE POLICY "metabolic_logs_update" ON public.metabolic_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "metabolic_logs_delete" ON public.metabolic_logs;
CREATE POLICY "metabolic_logs_delete" ON public.metabolic_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 14. REVIEW LOGS (SRS)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.review_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  flashcard_id UUID REFERENCES public.flashcards(id) ON DELETE CASCADE NOT NULL,
  quality INTEGER NOT NULL,
  ease_factor REAL,
  interval_days INTEGER,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.review_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "review_logs_select" ON public.review_logs;
CREATE POLICY "review_logs_select" ON public.review_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "review_logs_insert" ON public.review_logs;
CREATE POLICY "review_logs_insert" ON public.review_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "review_logs_update" ON public.review_logs;
CREATE POLICY "review_logs_update" ON public.review_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "review_logs_delete" ON public.review_logs;
CREATE POLICY "review_logs_delete" ON public.review_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 15. SITE SETTINGS & CONTENT FLAGS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "site_settings_select" ON public.site_settings;
CREATE POLICY "site_settings_select" ON public.site_settings FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "site_settings_insert" ON public.site_settings;
CREATE POLICY "site_settings_insert" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "site_settings_update" ON public.site_settings;
CREATE POLICY "site_settings_update" ON public.site_settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "site_settings_delete" ON public.site_settings;
CREATE POLICY "site_settings_delete" ON public.site_settings FOR DELETE TO authenticated USING (true);

INSERT INTO public.site_settings (id, data)
VALUES ('default', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 16. GLOBAL CATALOGS + USER OVERRIDES
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='foods' AND column_name='is_global') THEN
    ALTER TABLE public.foods ADD COLUMN IF NOT EXISTS is_global BOOLEAN NOT NULL DEFAULT false;
  END IF;
END $$;

DROP POLICY IF EXISTS "global_foods_select" ON public.foods;
CREATE POLICY "global_foods_select" ON public.foods FOR SELECT TO authenticated USING (is_global = true OR auth.uid() = created_by);

-- ============================================================
-- 17. GARDEN & TASK SETTINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.task_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.task_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "task_settings_select" ON public.task_settings;
CREATE POLICY "task_settings_select" ON public.task_settings FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "task_settings_insert" ON public.task_settings;
CREATE POLICY "task_settings_insert" ON public.task_settings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "task_settings_update" ON public.task_settings;
CREATE POLICY "task_settings_update" ON public.task_settings FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "task_settings_delete" ON public.task_settings;
CREATE POLICY "task_settings_delete" ON public.task_settings FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 18. SOCIAL
-- ============================================================
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (follower_id, following_id)
);

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "posts_select" ON public.posts;
CREATE POLICY "posts_select" ON public.posts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "posts_insert" ON public.posts;
CREATE POLICY "posts_insert" ON public.posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "posts_update" ON public.posts;
CREATE POLICY "posts_update" ON public.posts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "posts_delete" ON public.posts;
CREATE POLICY "posts_delete" ON public.posts FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "post_likes_select" ON public.post_likes;
CREATE POLICY "post_likes_select" ON public.post_likes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "post_likes_insert" ON public.post_likes;
CREATE POLICY "post_likes_insert" ON public.post_likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "post_likes_delete" ON public.post_likes;
CREATE POLICY "post_likes_delete" ON public.post_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "post_comments_select" ON public.post_comments;
CREATE POLICY "post_comments_select" ON public.post_comments FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "post_comments_insert" ON public.post_comments;
CREATE POLICY "post_comments_insert" ON public.post_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "post_comments_update" ON public.post_comments;
CREATE POLICY "post_comments_update" ON public.post_comments FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "post_comments_delete" ON public.post_comments;
CREATE POLICY "post_comments_delete" ON public.post_comments FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "follows_select" ON public.follows;
CREATE POLICY "follows_select" ON public.follows FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "follows_insert" ON public.follows;
CREATE POLICY "follows_insert" ON public.follows FOR INSERT TO authenticated WITH CHECK (auth.uid() = follower_id);
DROP POLICY IF EXISTS "follows_delete" ON public.follows;
CREATE POLICY "follows_delete" ON public.follows FOR DELETE TO authenticated USING (auth.uid() = follower_id);

-- ============================================================
-- 19. PROFESSIONAL (base)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.professional_patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  patient_email TEXT,
  patient_phone TEXT,
  patient_birth_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  offline_patient_synthetic_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (professional_id, patient_id)
);

CREATE TABLE IF NOT EXISTS public.professional_appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  patient_link_id UUID REFERENCES public.professional_patients(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  appointment_date TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 50,
  location_name TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.professional_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  patient_link_id UUID REFERENCES public.professional_patients(id) ON DELETE CASCADE NOT NULL,
  appointment_id UUID REFERENCES public.professional_appointments(id) ON DELETE SET NULL,
  title TEXT,
  content TEXT NOT NULL,
  note_type TEXT NOT NULL DEFAULT 'session',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.professional_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  address TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.professional_patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "professional_patients_pro_select" ON public.professional_patients;
CREATE POLICY "professional_patients_pro_select" ON public.professional_patients FOR SELECT TO authenticated USING (auth.uid() = professional_id OR auth.uid() = patient_id);
DROP POLICY IF EXISTS "professional_patients_pro_insert" ON public.professional_patients;
CREATE POLICY "professional_patients_pro_insert" ON public.professional_patients FOR INSERT TO authenticated WITH CHECK (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_patients_pro_update" ON public.professional_patients;
CREATE POLICY "professional_patients_pro_update" ON public.professional_patients FOR UPDATE TO authenticated USING (auth.uid() = professional_id OR auth.uid() = patient_id) WITH CHECK (auth.uid() = professional_id OR auth.uid() = patient_id);
DROP POLICY IF EXISTS "professional_patients_pro_delete" ON public.professional_patients;
CREATE POLICY "professional_patients_pro_delete" ON public.professional_patients FOR DELETE TO authenticated USING (auth.uid() = professional_id);

DROP POLICY IF EXISTS "professional_appointments_select" ON public.professional_appointments;
CREATE POLICY "professional_appointments_select" ON public.professional_appointments FOR SELECT TO authenticated USING (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_appointments_insert" ON public.professional_appointments;
CREATE POLICY "professional_appointments_insert" ON public.professional_appointments FOR INSERT TO authenticated WITH CHECK (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_appointments_update" ON public.professional_appointments;
CREATE POLICY "professional_appointments_update" ON public.professional_appointments FOR UPDATE TO authenticated USING (auth.uid() = professional_id) WITH CHECK (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_appointments_delete" ON public.professional_appointments;
CREATE POLICY "professional_appointments_delete" ON public.professional_appointments FOR DELETE TO authenticated USING (auth.uid() = professional_id);

DROP POLICY IF EXISTS "professional_notes_select" ON public.professional_notes;
CREATE POLICY "professional_notes_select" ON public.professional_notes FOR SELECT TO authenticated USING (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_notes_insert" ON public.professional_notes;
CREATE POLICY "professional_notes_insert" ON public.professional_notes FOR INSERT TO authenticated WITH CHECK (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_notes_update" ON public.professional_notes;
CREATE POLICY "professional_notes_update" ON public.professional_notes FOR UPDATE TO authenticated USING (auth.uid() = professional_id) WITH CHECK (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_notes_delete" ON public.professional_notes;
CREATE POLICY "professional_notes_delete" ON public.professional_notes FOR DELETE TO authenticated USING (auth.uid() = professional_id);

DROP POLICY IF EXISTS "professional_locations_select" ON public.professional_locations;
CREATE POLICY "professional_locations_select" ON public.professional_locations FOR SELECT TO authenticated USING (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_locations_insert" ON public.professional_locations;
CREATE POLICY "professional_locations_insert" ON public.professional_locations FOR INSERT TO authenticated WITH CHECK (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_locations_update" ON public.professional_locations;
CREATE POLICY "professional_locations_update" ON public.professional_locations FOR UPDATE TO authenticated USING (auth.uid() = professional_id) WITH CHECK (auth.uid() = professional_id);
DROP POLICY IF EXISTS "professional_locations_delete" ON public.professional_locations;
CREATE POLICY "professional_locations_delete" ON public.professional_locations FOR DELETE TO authenticated USING (auth.uid() = professional_id);

-- ============================================================
-- 19b. IS_MASTER HELPER (before AI tables, which use it in RLS)
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_master()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'master'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_master() TO authenticated;

-- ============================================================
-- 20. AI INFRASTRUCTURE PHASE 1
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_provider_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL UNIQUE CHECK (provider IN ('openai', 'gemini', 'anthropic')),
  display_name TEXT NOT NULL,
  api_key_encrypted TEXT,
  base_url TEXT NOT NULL,
  default_model TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT false,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_provider_settings_provider ON public.ai_provider_settings(provider);

ALTER TABLE public.ai_provider_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "master_select_ai_provider_settings" ON public.ai_provider_settings;
CREATE POLICY "master_select_ai_provider_settings" ON public.ai_provider_settings
  FOR SELECT TO authenticated
  USING (public.is_master());

DROP POLICY IF EXISTS "master_insert_ai_provider_settings" ON public.ai_provider_settings;
CREATE POLICY "master_insert_ai_provider_settings" ON public.ai_provider_settings
  FOR INSERT TO authenticated
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "master_update_ai_provider_settings" ON public.ai_provider_settings;
CREATE POLICY "master_update_ai_provider_settings" ON public.ai_provider_settings
  FOR UPDATE TO authenticated
  USING (public.is_master())
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "master_delete_ai_provider_settings" ON public.ai_provider_settings;
CREATE POLICY "master_delete_ai_provider_settings" ON public.ai_provider_settings
  FOR DELETE TO authenticated
  USING (public.is_master());

INSERT INTO public.ai_provider_settings (provider, display_name, base_url, default_model, enabled)
VALUES
  ('openai', 'ChatGPT / OpenAI', 'https://api.openai.com/v1', 'gpt-4o-mini', false),
  ('gemini', 'Google Gemini', 'https://generativelanguage.googleapis.com/v1beta', 'gemini-1.5-flash', false),
  ('anthropic', 'Claude / Anthropic', 'https://api.anthropic.com/v1', 'claude-3-5-haiku-20241022', false)
ON CONFLICT (provider) DO NOTHING;

-- ============================================================
-- 21. AI CONFIG
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  ai_enabled BOOLEAN NOT NULL DEFAULT false,
  features_enabled JSONB NOT NULL DEFAULT '{
    "resumo_prontuario": {"common": false, "pro": false},
    "gerar_treino": {"common": false, "pro": false},
    "assistente_estudos": {"common": false, "pro": false},
    "analise_financeira": {"common": false, "pro": false}
  }'::jsonb,
  quota_pro_daily INT NOT NULL DEFAULT 50,
  quota_pro_monthly INT NOT NULL DEFAULT 1000,
  quota_common_daily INT NOT NULL DEFAULT 5,
  quota_common_monthly INT NOT NULL DEFAULT 50,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated_select_ai_config" ON public.ai_config;
CREATE POLICY "authenticated_select_ai_config" ON public.ai_config
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "master_insert_ai_config" ON public.ai_config;
CREATE POLICY "master_insert_ai_config" ON public.ai_config
  FOR INSERT TO authenticated
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "master_update_ai_config" ON public.ai_config;
CREATE POLICY "master_update_ai_config" ON public.ai_config
  FOR UPDATE TO authenticated
  USING (public.is_master())
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "master_delete_ai_config" ON public.ai_config;
CREATE POLICY "master_delete_ai_config" ON public.ai_config
  FOR DELETE TO authenticated
  USING (public.is_master());

INSERT INTO public.ai_config (id, ai_enabled, quota_pro_daily, quota_pro_monthly, quota_common_daily, quota_common_monthly)
VALUES ('default', false, 50, 1000, 5, 50)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 22. AI USAGE LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  provider TEXT NOT NULL,
  model TEXT,
  feature TEXT NOT NULL,
  prompt_tokens INT DEFAULT 0,
  completion_tokens INT DEFAULT 0,
  total_tokens INT DEFAULT 0,
  cost_usd NUMERIC DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('success', 'error')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_user_id ON public.ai_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_created_at ON public.ai_usage_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_provider ON public.ai_usage_logs(provider);

ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_ai_usage_logs" ON public.ai_usage_logs;
CREATE POLICY "select_ai_usage_logs" ON public.ai_usage_logs
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_master());

DROP POLICY IF EXISTS "insert_ai_usage_logs" ON public.ai_usage_logs;
CREATE POLICY "insert_ai_usage_logs" ON public.ai_usage_logs
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_master());

DROP POLICY IF EXISTS "master_delete_ai_usage_logs" ON public.ai_usage_logs;
CREATE POLICY "master_delete_ai_usage_logs" ON public.ai_usage_logs
  FOR DELETE TO authenticated
  USING (public.is_master());

-- ============================================================
-- 23. AI PRICING
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_pricing (
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  input_usd_per_1k NUMERIC NOT NULL DEFAULT 0,
  output_usd_per_1k NUMERIC NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (provider, model)
);

ALTER TABLE public.ai_pricing ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "master_select_ai_pricing" ON public.ai_pricing;
CREATE POLICY "master_select_ai_pricing" ON public.ai_pricing
  FOR SELECT TO authenticated
  USING (public.is_master());

DROP POLICY IF EXISTS "master_insert_ai_pricing" ON public.ai_pricing;
CREATE POLICY "master_insert_ai_pricing" ON public.ai_pricing
  FOR INSERT TO authenticated
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "master_update_ai_pricing" ON public.ai_pricing;
CREATE POLICY "master_update_ai_pricing" ON public.ai_pricing
  FOR UPDATE TO authenticated
  USING (public.is_master())
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "master_delete_ai_pricing" ON public.ai_pricing;
CREATE POLICY "master_delete_ai_pricing" ON public.ai_pricing
  FOR DELETE TO authenticated
  USING (public.is_master());

INSERT INTO public.ai_pricing (provider, model, input_usd_per_1k, output_usd_per_1k)
VALUES
  ('openai', 'gpt-4o-mini', 0.00015, 0.0006),
  ('openai', 'gpt-4o', 0.0025, 0.01),
  ('gemini', 'gemini-1.5-flash', 0.000075, 0.0003),
  ('gemini', 'gemini-1.5-pro', 0.00125, 0.005),
  ('anthropic', 'claude-3-5-haiku-20241022', 0.0008, 0.004),
  ('anthropic', 'claude-3-5-sonnet-20241022', 0.003, 0.015)
ON CONFLICT (provider, model) DO UPDATE
SET input_usd_per_1k = EXCLUDED.input_usd_per_1k,
    output_usd_per_1k = EXCLUDED.output_usd_per_1k;

-- ============================================================
-- 25. OFFLINE PATIENTS (RPCs)
-- ============================================================
CREATE OR REPLACE FUNCTION public.check_offline_email(p_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public, extensions, auth
AS $$
DECLARE
  v_exists BOOLEAN;
BEGIN
  IF p_email IS NULL OR trim(p_email) = '' THEN
    RETURN false;
  END IF;
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE lower(email) = lower(trim(p_email))
  ) INTO v_exists;
  RETURN v_exists;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_offline_patient(
  p_professional_id UUID,
  p_name TEXT,
  p_email TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_birth_date DATE DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, auth
AS $$
DECLARE
  v_link_id UUID;
  v_synthetic_email TEXT;
  v_user_id UUID;
BEGIN
  -- E-mail informado e já existente? Recusa.
  IF p_email IS NOT NULL AND trim(p_email) <> '' THEN
    IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = lower(trim(p_email))) THEN
      RAISE EXCEPTION 'E-mail já cadastrado na plataforma';
    END IF;
  END IF;

  -- Gera e-mail sintético interno (nunca exibido na UI)
  v_synthetic_email := 'offline_' || lower(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)) || '@pacientes.offline';

  -- Cria usuário sintético em auth.users
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
    is_super_admin, role, aud,
    confirmation_token, recovery_token, email_change_token_new,
    email_change, email_change_token_current,
    phone, phone_change, phone_change_token, reauthentication_token
  ) VALUES (
    gen_random_uuid(), '00000000-0000-0000-0000-000000000000',
    v_synthetic_email,
    crypt('offline-no-login-' || gen_random_uuid()::text, gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider": "email", "providers": ["email"]}',
    jsonb_build_object('name', p_name, 'offline_patient', true),
    false, 'authenticated', 'authenticated',
    '', '', '', '', '',
    NULL, '', '', ''
  )
  RETURNING id INTO v_user_id;

  -- Perfil do paciente offline (sem e-mail real)
  INSERT INTO public.profiles (id, email, name)
  VALUES (v_user_id, NULL, p_name)
  ON CONFLICT (id) DO NOTHING;

  -- Vínculo profissional-paciente
  INSERT INTO public.professional_patients (
    professional_id, patient_id, patient_name, patient_email, patient_phone,
    patient_birth_date, status, offline_patient_synthetic_email
  ) VALUES (
    p_professional_id, v_user_id, p_name,
    NULL, p_phone, p_birth_date, 'active', v_synthetic_email
  )
  RETURNING id INTO v_link_id;

  RETURN v_link_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.convert_offline_patient(
  p_link_id UUID,
  p_email TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, auth
AS $$
DECLARE
  v_patient_id UUID;
  v_current_email TEXT;
BEGIN
  SELECT pp.patient_id, pp.offline_patient_synthetic_email
  INTO v_patient_id, v_current_email
  FROM public.professional_patients pp
  WHERE pp.id = p_link_id;

  IF v_patient_id IS NULL THEN
    RAISE EXCEPTION 'Vínculo de paciente não encontrado';
  END IF;

  IF p_email IS NULL OR trim(p_email) = '' THEN
    RAISE EXCEPTION 'E-mail obrigatório para conversão';
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = lower(trim(p_email)) AND id <> v_patient_id) THEN
    RAISE EXCEPTION 'E-mail já cadastrado na plataforma';
  END IF;

  UPDATE auth.users
  SET email = lower(trim(p_email)),
      raw_user_meta_data = raw_user_meta_data || '{"offline_patient": false}'::jsonb
  WHERE id = v_patient_id;

  UPDATE public.profiles
  SET email = lower(trim(p_email))
  WHERE id = v_patient_id;

  UPDATE public.professional_patients
  SET patient_email = lower(trim(p_email)),
      offline_patient_synthetic_email = NULL
  WHERE id = p_link_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_offline_patient_email(
  p_link_id UUID,
  p_email TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, auth
AS $$
BEGIN
  IF p_email IS NULL OR trim(p_email) = '' THEN
    RAISE EXCEPTION 'E-mail obrigatório';
  END IF;
  UPDATE public.professional_patients
  SET patient_email = lower(trim(p_email))
  WHERE id = p_link_id;
END;
$$;

-- ============================================================
-- 26. PROFESSIONAL RPCs: restore / delete patient
-- ============================================================
CREATE OR REPLACE FUNCTION public.restore_patient_link(p_link_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, auth
AS $$
BEGIN
  UPDATE public.professional_patients
  SET status = 'active'
  WHERE id = p_link_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_patient_from_pro(p_link_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, auth
AS $$
DECLARE
  v_patient_id UUID;
  v_is_offline BOOLEAN;
BEGIN
  SELECT patient_id, (offline_patient_synthetic_email IS NOT NULL)
  INTO v_patient_id, v_is_offline
  FROM public.professional_patients
  WHERE id = p_link_id;

  DELETE FROM public.professional_notes WHERE patient_link_id = p_link_id;
  DELETE FROM public.professional_appointments WHERE patient_link_id = p_link_id;
  DELETE FROM public.professional_patients WHERE id = p_link_id;

  IF v_is_offline AND v_patient_id IS NOT NULL THEN
    DELETE FROM public.profiles WHERE id = v_patient_id;
    DELETE FROM auth.users WHERE id = v_patient_id;
  END IF;
END;
$$;

-- ============================================================
-- 27. EXTRA COLUMNS on professional tables
-- ============================================================
ALTER TABLE public.professional_patients ADD COLUMN IF NOT EXISTS is_multidisciplinary BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.professional_notes ADD COLUMN IF NOT EXISTS location_name TEXT;
ALTER TABLE public.professional_appointments ADD COLUMN IF NOT EXISTS reminder_task_id UUID;

-- ============================================================
-- 28. SEED AUTH USER (owner)
-- ============================================================
DO $$
DECLARE
  new_user_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'felipecozendey@gmail.com') THEN
    new_user_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      new_user_id,
      '00000000-0000-0000-0000-000000000000',
      'felipecozendey@gmail.com',
      crypt('Skip@Pass', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}',
      '{"name": "Felipe Cozendey"}',
      false, 'authenticated', 'authenticated',
      '', '', '', '', '',
      NULL, '', '', ''
    );
  END IF;
END $$;

-- ============================================================
-- 29. GRANTS
-- ============================================================
GRANT EXECUTE ON FUNCTION public.check_offline_email(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_offline_patient(UUID, TEXT, TEXT, TEXT, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.convert_offline_patient(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_offline_patient_email(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.restore_patient_link(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_patient_from_pro(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_master() TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;
