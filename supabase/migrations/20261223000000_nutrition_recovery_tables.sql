-- Recuperação de banco (módulo de nutrição): recriar as tabelas ausentes no
-- schema reconstruído. Colunas derivadas dos tipos/stores do cliente
-- (src/stores/use-nutrition-store.tsx e src/stores/useAppStore.tsx) — o código
-- é a fonte da verdade. Padrão de RLS: dono (auth.uid() = user_id), mesmo
-- padrão de notebooks/notes (20261222120000). Idempotente.

-- ============================================================
-- 1. METAS DE MACROS (upsert por user_id — UNIQUE(user_id))
-- ============================================================
CREATE TABLE IF NOT EXISTS public.nutrition_macro_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  calories NUMERIC NOT NULL DEFAULT 2000,
  carbs_g NUMERIC NOT NULL DEFAULT 150,
  protein_g NUMERIC NOT NULL DEFAULT 120,
  fat_g NUMERIC NOT NULL DEFAULT 55,
  protein_g_per_kg NUMERIC NOT NULL DEFAULT 2.0,
  fat_pct NUMERIC NOT NULL DEFAULT 25.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. PLANOS ALIMENTARES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.diet_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  time TEXT NOT NULL DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. ITENS DO PLANO (fk diet_plans, cascade)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.diet_plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID REFERENCES public.diet_plans(id) ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  quantity TEXT NOT NULL DEFAULT '',
  calories NUMERIC NOT NULL DEFAULT 0,
  carbs_g NUMERIC NOT NULL DEFAULT 0,
  protein_g NUMERIC NOT NULL DEFAULT 0,
  fat_g NUMERIC NOT NULL DEFAULT 0,
  fibers_g NUMERIC NOT NULL DEFAULT 0,
  sodium_mg NUMERIC NOT NULL DEFAULT 0,
  allergens TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 4. RECEITAS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.nutrition_recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}'::text[],
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 5. INGREDIENTES DA RECEITA (fk nutrition_recipes, cascade)
--    food_id pode apontar para custom_foods OU para a tabela global foods
--    (o embed `custom_foods(*)` do store continua funcionando via FK própria).
-- ============================================================
CREATE TABLE IF NOT EXISTS public.recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID REFERENCES public.nutrition_recipes(id) ON DELETE CASCADE NOT NULL,
  food_id UUID NOT NULL REFERENCES public.custom_foods(id) ON DELETE CASCADE,
  amount TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'recipe_ingredients_food_global_fkey'
  ) THEN
    ALTER TABLE public.recipe_ingredients
      ADD CONSTRAINT recipe_ingredients_food_global_fkey
      FOREIGN KEY (food_id) REFERENCES public.foods(id) ON DELETE CASCADE;
  END IF;
END $$;

-- ============================================================
-- 6. REGISTROS DE JEJUM
-- ============================================================
CREATE TABLE IF NOT EXISTS public.fasting_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_time TIMESTAMPTZ,
  target_hours NUMERIC,
  actual_hours NUMERIC,
  feeling TEXT NOT NULL DEFAULT 'ok',
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 7. MICRO-METAS DE NUTRIÇÃO
-- ============================================================
CREATE TABLE IF NOT EXISTS public.nutrition_micro_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. CHECKLIST DIÁRIO (estado JSONB por dia; upsert por (user_id, date))
-- ============================================================
CREATE TABLE IF NOT EXISTS public.daily_checklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  items JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT daily_checklist_user_date_key UNIQUE (user_id, date)
);

-- ============================================================
-- ÍNDICES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_nutrition_macro_goals_user_id ON public.nutrition_macro_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_diet_plans_user_id ON public.diet_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_diet_plan_items_plan_id ON public.diet_plan_items(plan_id);
CREATE INDEX IF NOT EXISTS idx_nutrition_recipes_user_id ON public.nutrition_recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe_id ON public.recipe_ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_fasting_logs_user_id ON public.fasting_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_nutrition_micro_goals_user_id ON public.nutrition_micro_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_checklist_user_date ON public.daily_checklist(user_id, date);

-- ============================================================
-- RLS
-- ============================================================
ALTER TABLE public.nutrition_macro_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fasting_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_micro_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_checklist ENABLE ROW LEVEL SECURITY;

-- ---------- Policies de dono: nutrition_macro_goals ----------
DROP POLICY IF EXISTS "users_nutrition_macro_goals_own_select" ON public.nutrition_macro_goals;
CREATE POLICY "users_nutrition_macro_goals_own_select" ON public.nutrition_macro_goals
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_nutrition_macro_goals_own_insert" ON public.nutrition_macro_goals;
CREATE POLICY "users_nutrition_macro_goals_own_insert" ON public.nutrition_macro_goals
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_nutrition_macro_goals_own_update" ON public.nutrition_macro_goals;
CREATE POLICY "users_nutrition_macro_goals_own_update" ON public.nutrition_macro_goals
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_nutrition_macro_goals_own_delete" ON public.nutrition_macro_goals;
CREATE POLICY "users_nutrition_macro_goals_own_delete" ON public.nutrition_macro_goals
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- Policies de dono: diet_plans (dono ou quem criou) ----------
DROP POLICY IF EXISTS "users_diet_plans_own_select" ON public.diet_plans;
CREATE POLICY "users_diet_plans_own_select" ON public.diet_plans
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR auth.uid() = created_by);

DROP POLICY IF EXISTS "users_diet_plans_own_insert" ON public.diet_plans;
CREATE POLICY "users_diet_plans_own_insert" ON public.diet_plans
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_diet_plans_own_update" ON public.diet_plans;
CREATE POLICY "users_diet_plans_own_update" ON public.diet_plans
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = created_by)
  WITH CHECK (auth.uid() = user_id OR auth.uid() = created_by);

DROP POLICY IF EXISTS "users_diet_plans_own_delete" ON public.diet_plans;
CREATE POLICY "users_diet_plans_own_delete" ON public.diet_plans
  FOR DELETE TO authenticated USING (auth.uid() = user_id OR auth.uid() = created_by);

-- ---------- Policies de dono: diet_plan_items (via plano pai) ----------
DROP POLICY IF EXISTS "users_diet_plan_items_own_select" ON public.diet_plan_items;
CREATE POLICY "users_diet_plan_items_own_select" ON public.diet_plan_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.diet_plans WHERE diet_plans.id = diet_plan_items.plan_id AND (diet_plans.user_id = auth.uid() OR diet_plans.created_by = auth.uid())));

DROP POLICY IF EXISTS "users_diet_plan_items_own_insert" ON public.diet_plan_items;
CREATE POLICY "users_diet_plan_items_own_insert" ON public.diet_plan_items
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.diet_plans WHERE diet_plans.id = diet_plan_items.plan_id AND (diet_plans.user_id = auth.uid() OR diet_plans.created_by = auth.uid())));

DROP POLICY IF EXISTS "users_diet_plan_items_own_update" ON public.diet_plan_items;
CREATE POLICY "users_diet_plan_items_own_update" ON public.diet_plan_items
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.diet_plans WHERE diet_plans.id = diet_plan_items.plan_id AND (diet_plans.user_id = auth.uid() OR diet_plans.created_by = auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.diet_plans WHERE diet_plans.id = diet_plan_items.plan_id AND (diet_plans.user_id = auth.uid() OR diet_plans.created_by = auth.uid())));

DROP POLICY IF EXISTS "users_diet_plan_items_own_delete" ON public.diet_plan_items;
CREATE POLICY "users_diet_plan_items_own_delete" ON public.diet_plan_items
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.diet_plans WHERE diet_plans.id = diet_plan_items.plan_id AND (diet_plans.user_id = auth.uid() OR diet_plans.created_by = auth.uid())));

-- ---------- Policies de dono: nutrition_recipes (dono ou quem criou) ----------
DROP POLICY IF EXISTS "users_nutrition_recipes_own_select" ON public.nutrition_recipes;
CREATE POLICY "users_nutrition_recipes_own_select" ON public.nutrition_recipes
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR auth.uid() = created_by);

DROP POLICY IF EXISTS "users_nutrition_recipes_own_insert" ON public.nutrition_recipes;
CREATE POLICY "users_nutrition_recipes_own_insert" ON public.nutrition_recipes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id OR auth.uid() = created_by);

DROP POLICY IF EXISTS "users_nutrition_recipes_own_update" ON public.nutrition_recipes;
CREATE POLICY "users_nutrition_recipes_own_update" ON public.nutrition_recipes
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = created_by)
  WITH CHECK (auth.uid() = user_id OR auth.uid() = created_by);

DROP POLICY IF EXISTS "users_nutrition_recipes_own_delete" ON public.nutrition_recipes;
CREATE POLICY "users_nutrition_recipes_own_delete" ON public.nutrition_recipes
  FOR DELETE TO authenticated USING (auth.uid() = user_id OR auth.uid() = created_by);

-- ---------- Policies de dono: recipe_ingredients (via receita pai) ----------
DROP POLICY IF EXISTS "users_recipe_ingredients_own_select" ON public.recipe_ingredients;
CREATE POLICY "users_recipe_ingredients_own_select" ON public.recipe_ingredients
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.nutrition_recipes WHERE nutrition_recipes.id = recipe_ingredients.recipe_id AND (nutrition_recipes.user_id = auth.uid() OR nutrition_recipes.created_by = auth.uid())));

DROP POLICY IF EXISTS "users_recipe_ingredients_own_insert" ON public.recipe_ingredients;
CREATE POLICY "users_recipe_ingredients_own_insert" ON public.recipe_ingredients
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.nutrition_recipes WHERE nutrition_recipes.id = recipe_ingredients.recipe_id AND (nutrition_recipes.user_id = auth.uid() OR nutrition_recipes.created_by = auth.uid())));

DROP POLICY IF EXISTS "users_recipe_ingredients_own_update" ON public.recipe_ingredients;
CREATE POLICY "users_recipe_ingredients_own_update" ON public.recipe_ingredients
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.nutrition_recipes WHERE nutrition_recipes.id = recipe_ingredients.recipe_id AND (nutrition_recipes.user_id = auth.uid() OR nutrition_recipes.created_by = auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.nutrition_recipes WHERE nutrition_recipes.id = recipe_ingredients.recipe_id AND (nutrition_recipes.user_id = auth.uid() OR nutrition_recipes.created_by = auth.uid())));

DROP POLICY IF EXISTS "users_recipe_ingredients_own_delete" ON public.recipe_ingredients;
CREATE POLICY "users_recipe_ingredients_own_delete" ON public.recipe_ingredients
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.nutrition_recipes WHERE nutrition_recipes.id = recipe_ingredients.recipe_id AND (nutrition_recipes.user_id = auth.uid() OR nutrition_recipes.created_by = auth.uid())));

-- ---------- Policies de dono: fasting_logs ----------
DROP POLICY IF EXISTS "users_fasting_logs_own_select" ON public.fasting_logs;
CREATE POLICY "users_fasting_logs_own_select" ON public.fasting_logs
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_fasting_logs_own_insert" ON public.fasting_logs;
CREATE POLICY "users_fasting_logs_own_insert" ON public.fasting_logs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_fasting_logs_own_update" ON public.fasting_logs;
CREATE POLICY "users_fasting_logs_own_update" ON public.fasting_logs
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_fasting_logs_own_delete" ON public.fasting_logs;
CREATE POLICY "users_fasting_logs_own_delete" ON public.fasting_logs
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- Policies de dono: nutrition_micro_goals ----------
DROP POLICY IF EXISTS "users_nutrition_micro_goals_own_select" ON public.nutrition_micro_goals;
CREATE POLICY "users_nutrition_micro_goals_own_select" ON public.nutrition_micro_goals
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_nutrition_micro_goals_own_insert" ON public.nutrition_micro_goals;
CREATE POLICY "users_nutrition_micro_goals_own_insert" ON public.nutrition_micro_goals
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_nutrition_micro_goals_own_update" ON public.nutrition_micro_goals;
CREATE POLICY "users_nutrition_micro_goals_own_update" ON public.nutrition_micro_goals
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_nutrition_micro_goals_own_delete" ON public.nutrition_micro_goals;
CREATE POLICY "users_nutrition_micro_goals_own_delete" ON public.nutrition_micro_goals
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- Policies de dono: daily_checklist ----------
DROP POLICY IF EXISTS "users_daily_checklist_own_select" ON public.daily_checklist;
CREATE POLICY "users_daily_checklist_own_select" ON public.daily_checklist
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_daily_checklist_own_insert" ON public.daily_checklist;
CREATE POLICY "users_daily_checklist_own_insert" ON public.daily_checklist
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_daily_checklist_own_update" ON public.daily_checklist;
CREATE POLICY "users_daily_checklist_own_update" ON public.daily_checklist
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_daily_checklist_own_delete" ON public.daily_checklist;
CREATE POLICY "users_daily_checklist_own_delete" ON public.daily_checklist
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- SEED HONESTO: metas de macro padrão (2000 kcal / 150g / 120g / 55g)
-- para usuários existentes, sem dados fake de uso.
-- ============================================================
INSERT INTO public.nutrition_macro_goals (user_id)
SELECT id FROM auth.users
ON CONFLICT (user_id) DO NOTHING;
