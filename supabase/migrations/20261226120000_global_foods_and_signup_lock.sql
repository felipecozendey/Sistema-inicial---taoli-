-- ============================================================
-- Correção da aba Sistema (catálogo global de alimentos) +
-- colunas faltantes de global_exercises + trava de novos cadastros
-- ============================================================

-- 1. Helper de updated_at (não existe no schema reconstruído)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 2. global_foods — tabela usada pela aba Sistema (Tabelas Nutricionais)
--    e pela busca de alimentos dos usuários (use-nutrition-store)
CREATE TABLE IF NOT EXISTS public.global_foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Geral',
  source_table TEXT NOT NULL DEFAULT 'TACO',
  base_unit TEXT NOT NULL DEFAULT '100g',
  calories NUMERIC NOT NULL DEFAULT 0,
  carbs_g NUMERIC NOT NULL DEFAULT 0,
  protein_g NUMERIC NOT NULL DEFAULT 0,
  fat_g NUMERIC NOT NULL DEFAULT 0,
  fibers_g NUMERIC NOT NULL DEFAULT 0,
  sodium_mg NUMERIC NOT NULL DEFAULT 0,
  allergens TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_global_foods_name ON public.global_foods(name);
CREATE INDEX IF NOT EXISTS idx_global_foods_category ON public.global_foods(category);
CREATE INDEX IF NOT EXISTS idx_global_foods_is_active ON public.global_foods(is_active);

DROP TRIGGER IF EXISTS trg_global_foods_updated_at ON public.global_foods;
CREATE TRIGGER trg_global_foods_updated_at
  BEFORE UPDATE ON public.global_foods
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.global_foods ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "global_foods_select" ON public.global_foods;
CREATE POLICY "global_foods_select" ON public.global_foods
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "global_foods_insert" ON public.global_foods;
CREATE POLICY "global_foods_insert" ON public.global_foods
  FOR INSERT TO authenticated
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "global_foods_update" ON public.global_foods;
CREATE POLICY "global_foods_update" ON public.global_foods
  FOR UPDATE TO authenticated
  USING (public.is_master())
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "global_foods_delete" ON public.global_foods;
CREATE POLICY "global_foods_delete" ON public.global_foods
  FOR DELETE TO authenticated
  USING (public.is_master());

-- Seed inicial TACO (só se a tabela acabou de ser criada e está vazia)
INSERT INTO public.global_foods (name, category, source_table, base_unit, calories, carbs_g, protein_g, fat_g, fibers_g, sodium_mg, allergens, tags, is_active)
SELECT * FROM (VALUES
  ('Arroz integral cozido', 'Cereais', 'TACO', '100g', 124, 25.8, 2.6, 1.0, 2.7, 1.0, NULL::text, ARRAY['taco','grãos']::text[], true),
  ('Arroz polido cozido', 'Cereais', 'TACO', '100g', 128, 28.1, 2.5, 0.2, 1.6, 1.0, NULL::text, ARRAY['taco','grãos']::text[], true),
  ('Feijão carioca cozido', 'Leguminosas', 'TACO', '100g', 76, 13.6, 4.8, 0.5, 8.5, 2.0, NULL::text, ARRAY['taco','leguminosas']::text[], true),
  ('Peito de frango grelhado', 'Carnes e Derivados', 'TACO', '100g', 159, 0, 32.0, 2.5, 0, 50.0, NULL::text, ARRAY['taco','proteína']::text[], true),
  ('Ovo de galinha cozido', 'Ovos e Derivados', 'TACO', '100g', 146, 0.6, 13.3, 9.5, 0, 146.0, 'Ovo', ARRAY['taco','proteína']::text[], true),
  ('Banana prata crua', 'Frutas', 'TACO', '100g', 98, 26.0, 1.3, 0.1, 2.0, 0, NULL::text, ARRAY['taco','frutas']::text[], true)
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM public.global_foods LIMIT 1);

-- 3. global_exercises — colunas usadas pelo painel que faltam no schema atual
ALTER TABLE public.global_exercises ADD COLUMN IF NOT EXISTS difficulty TEXT;
ALTER TABLE public.global_exercises ADD COLUMN IF NOT EXISTS instructions TEXT;
ALTER TABLE public.global_exercises ADD COLUMN IF NOT EXISTS video_url TEXT DEFAULT '';
ALTER TABLE public.global_exercises ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DROP TRIGGER IF EXISTS trg_global_exercises_updated_at ON public.global_exercises;
CREATE TRIGGER trg_global_exercises_updated_at
  BEFORE UPDATE ON public.global_exercises
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Policies de escrita (hoje só existe SELECT)
DROP POLICY IF EXISTS "global_exercises_insert" ON public.global_exercises;
CREATE POLICY "global_exercises_insert" ON public.global_exercises
  FOR INSERT TO authenticated
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "global_exercises_update" ON public.global_exercises;
CREATE POLICY "global_exercises_update" ON public.global_exercises
  FOR UPDATE TO authenticated
  USING (public.is_master())
  WITH CHECK (public.is_master());

DROP POLICY IF EXISTS "global_exercises_delete" ON public.global_exercises;
CREATE POLICY "global_exercises_delete" ON public.global_exercises
  FOR DELETE TO authenticated
  USING (public.is_master());

-- 4. Trava de cadastros: anon precisa ler as settings na landing/signup
DROP POLICY IF EXISTS "site_settings_anon_select" ON public.site_settings;
CREATE POLICY "site_settings_anon_select" ON public.site_settings
  FOR SELECT TO anon
  USING (true);

-- Garante a linha única de settings
INSERT INTO public.site_settings (id, data)
VALUES ('default', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;
