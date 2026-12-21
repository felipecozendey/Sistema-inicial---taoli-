-- Estudos: criar tabelas notebooks e notes (ausentes no schema reconstruído).
-- Padrão de RLS: dono (auth.uid() = user_id), mesmo padrão de tasks/habits.
-- Não altera decks/flashcards/review_logs.

-- ============================================================
-- NOTEBOOKS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notebooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  emoji TEXT,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- NOTES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  notebook_id UUID REFERENCES public.notebooks(id) ON DELETE SET NULL,
  title TEXT,
  content TEXT,
  emoji TEXT,
  tag_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notebooks_user_id ON public.notebooks(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON public.notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_notebook_id ON public.notes(notebook_id);

ALTER TABLE public.notebooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- ---------- Policies de dono: notebooks ----------
DROP POLICY IF EXISTS "users_notebooks_own_select" ON public.notebooks;
CREATE POLICY "users_notebooks_own_select" ON public.notebooks
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_notebooks_own_insert" ON public.notebooks;
CREATE POLICY "users_notebooks_own_insert" ON public.notebooks
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_notebooks_own_update" ON public.notebooks;
CREATE POLICY "users_notebooks_own_update" ON public.notebooks
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_notebooks_own_delete" ON public.notebooks;
CREATE POLICY "users_notebooks_own_delete" ON public.notebooks
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- Policies de dono: notes ----------
DROP POLICY IF EXISTS "users_notes_own_select" ON public.notes;
CREATE POLICY "users_notes_own_select" ON public.notes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_notes_own_insert" ON public.notes;
CREATE POLICY "users_notes_own_insert" ON public.notes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_notes_own_update" ON public.notes;
CREATE POLICY "users_notes_own_update" ON public.notes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_notes_own_delete" ON public.notes;
CREATE POLICY "users_notes_own_delete" ON public.notes
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
