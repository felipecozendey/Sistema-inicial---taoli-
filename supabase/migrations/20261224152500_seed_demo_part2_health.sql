-- =============================================================
-- Seed demo — Parte 2: Saúde (Taoli)
-- Dados de exemplo para os pacientes demo da Parte 1
-- (migração 20261224150000_seed_demo_part1_users.sql).
-- Idempotente: todas as linhas usam UUIDs fixos (prefixo b4…)
-- com ON CONFLICT DO NOTHING. Títulos/nomes marcados com [Demo].
-- O usuário master (felipecozendey@gmail.com) NÃO é tocado.
-- =============================================================

-- ---------------------------------------------------------------
-- 0. Catálogo global de exercícios (global_exercises estava vazio)
-- ---------------------------------------------------------------
INSERT INTO public.global_exercises (id, name, muscle_group, equipment, description, is_active) VALUES
  ('b4000000-0000-4000-8000-0000000000e1', 'Agachamento Livre', 'Pernas', 'Barra', '[Demo] Exercício de exemplo do catálogo.', true),
  ('b4000000-0000-4000-8000-0000000000e2', 'Supino Reto com Barra', 'Peito', 'Barra', '[Demo] Exercício de exemplo do catálogo.', true),
  ('b4000000-0000-4000-8000-0000000000e3', 'Puxada Alta na Polia', 'Costas', 'Polia', '[Demo] Exercício de exemplo do catálogo.', true),
  ('b4000000-0000-4000-8000-0000000000e4', 'Rosca Direta com Barra', 'Bíceps', 'Barra', '[Demo] Exercício de exemplo do catálogo.', true),
  ('b4000000-0000-4000-8000-0000000000e5', 'Tríceps na Polia', 'Tríceps', 'Polia', '[Demo] Exercício de exemplo do catálogo.', true)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 1. body_metrics — Maria emagrecendo, Pedro ganhando massa
-- ---------------------------------------------------------------
INSERT INTO public.body_metrics (id, user_id, weight_kg, height_cm, body_fat_pct, muscle_mass_kg, waist_cm, notes, recorded_at) VALUES
  -- Maria Silva (emagrecendo)
  ('b4000000-0000-4000-8000-000000000101', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 78.4, 165, 34.2, 24.8, 92.0, '[Demo] Avaliação inicial de rotina.', ((now() - interval '2 months')::date + time '08:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000102', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 76.9, 165, 33.0, 24.9, 90.0, '[Demo] Boa adesão ao plano alimentar.', ((now() - interval '1 month')::date + time '08:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000103', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 75.3, 165, 31.6, 25.1, 87.5, '[Demo] Evolução consistente de peso e cintura.', ((now() - interval '2 days')::date + time '08:00')::timestamptz),
  -- Pedro Almeida (ganhando massa)
  ('b4000000-0000-4000-8000-000000000104', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 70.2, 178, 15.8, 30.6, 80.0, '[Demo] Início do ciclo de hipertrofia.', ((now() - interval '2 months')::date + time '09:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000105', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 71.4, 178, 15.9, 31.5, 80.5, '[Demo] Ganho de massa com pouca variação de gordura.', ((now() - interval '1 month')::date + time '09:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000106', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 72.7, 178, 16.1, 32.4, 81.0, '[Demo] Evolução de força e massa muscular.', ((now() - interval '2 days')::date + time '09:00')::timestamptz)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 2. vital_signs — 5 por paciente (o último da Maria levemente alterado)
-- ---------------------------------------------------------------
INSERT INTO public.vital_signs (id, user_id, systolic, diastolic, heart_rate, temperature, glucose, o2_saturation, recorded_at) VALUES
  -- Maria Silva (4 normais + 1 levemente alterada para testar alertas)
  ('b4000000-0000-4000-8000-000000000201', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 118, 76, 68, 36.5, 92, 98, ((now() - interval '28 days')::date + time '08:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000202', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 116, 74, 70, 36.4, 90, 98, ((now() - interval '21 days')::date + time '08:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000203', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 120, 78, 66, 36.6, 94, 97, ((now() - interval '14 days')::date + time '08:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000204', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 122, 79, 72, 36.5, 96, 98, ((now() - interval '7 days')::date + time '08:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000205', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 148, 95, 96, 37.1, 124, 95, ((now() - interval '1 day')::date + time '08:30')::timestamptz),
  -- Pedro Almeida (todos normais)
  ('b4000000-0000-4000-8000-000000000211', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 122, 78, 64, 36.4, 88, 98, ((now() - interval '28 days')::date + time '09:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000212', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 120, 76, 66, 36.3, 90, 98, ((now() - interval '21 days')::date + time '09:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000213', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 124, 80, 62, 36.5, 86, 99, ((now() - interval '14 days')::date + time '09:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000214', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 121, 77, 68, 36.4, 92, 98, ((now() - interval '7 days')::date + time '09:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000215', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 118, 75, 65, 36.3, 89, 98, ((now() - interval '2 days')::date + time '09:30')::timestamptz)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 3. nutrition_macro_goals — 2000 kcal / 150g / 120g / 55g
-- ---------------------------------------------------------------
INSERT INTO public.nutrition_macro_goals (id, user_id, calories, carbs_g, protein_g, fat_g, protein_g_per_kg, fat_pct) VALUES
  ('b4000000-0000-4000-8000-000000000301', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 2000, 150, 120, 55, 2.0, 25.0),
  ('b4000000-0000-4000-8000-000000000302', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 2000, 150, 120, 55, 2.0, 25.0)
ON CONFLICT (user_id) DO NOTHING;

-- ---------------------------------------------------------------
-- 4. meal_logs — 7 refeições (Maria) e 8 (Pedro) nos últimos 3 dias
-- ---------------------------------------------------------------
INSERT INTO public.meal_logs (id, user_id, meal_type, food_name, quantity, unit, calories, protein, carbs, fat, logged_at) VALUES
  -- Maria Silva — dia -2
  ('b4000000-0000-4000-8000-000000000401', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Café da Manhã', 'Omelete de claras com aveia e morango', 200, 'g', 320, 26, 30, 10, ((now() - interval '2 days')::date + time '07:40')::timestamptz),
  ('b4000000-0000-4000-8000-000000000402', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Almoço', 'Frango grelhado com arroz integral e brócolis', 380, 'g', 520, 45, 50, 12, ((now() - interval '2 days')::date + time '12:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000403', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Jantar', 'Salmão assado com salada e batata-doce', 350, 'g', 470, 36, 28, 22, ((now() - interval '2 days')::date + time '20:00')::timestamptz),
  -- Maria Silva — dia -1
  ('b4000000-0000-4000-8000-000000000404', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Café da Manhã', 'Panqueca de aveia com banana e canela', 250, 'g', 360, 18, 54, 8, ((now() - interval '1 day')::date + time '07:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000405', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Almoço', 'Patinho moído com purê de abóbora', 360, 'g', 500, 42, 38, 18, ((now() - interval '1 day')::date + time '12:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000406', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Lanche', 'Iogurte natural com castanhas', 180, 'g', 230, 12, 14, 13, ((now() - interval '1 day')::date + time '16:00')::timestamptz),
  -- Maria Silva — hoje
  ('b4000000-0000-4000-8000-000000000407', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Café da Manhã', 'Café com leite e tapioca com queijo', 220, 'g', 310, 14, 40, 9, (now()::date + time '07:45')::timestamptz),
  -- Pedro Almeida — dia -2
  ('b4000000-0000-4000-8000-000000000411', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Café da Manhã', 'Ovos mexidos com pão integral e abacate', 300, 'g', 540, 24, 42, 28, ((now() - interval '2 days')::date + time '07:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000412', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Almoço', 'Bife acebolado com arroz, feijão e salada', 450, 'g', 780, 48, 85, 22, ((now() - interval '2 days')::date + time '12:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000413', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Jantar', 'Macarrão integral ao sugo com frango', 420, 'g', 700, 45, 92, 12, ((now() - interval '2 days')::date + time '20:00')::timestamptz),
  -- Pedro Almeida — dia -1
  ('b4000000-0000-4000-8000-000000000414', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Café da Manhã', 'Vitamina de banana com aveia e leite', 400, 'g', 460, 18, 72, 9, ((now() - interval '1 day')::date + time '07:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000415', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Almoço', 'Frango grelhado com batata-doce e legumes', 430, 'g', 690, 50, 68, 16, ((now() - interval '1 day')::date + time '12:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000416', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Lanche', 'Sanduíche de atum com queijo', 220, 'g', 390, 28, 34, 12, ((now() - interval '1 day')::date + time '16:30')::timestamptz),
  -- Pedro Almeida — hoje
  ('b4000000-0000-4000-8000-000000000417', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Café da Manhã', 'Panquecas de aveia com mel e whey', 280, 'g', 540, 32, 66, 10, (now()::date + time '07:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000418', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Almoço', 'Estrogonofe de frango com arroz integral', 420, 'g', 730, 48, 78, 20, (now()::date + time '12:30')::timestamptz)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 5. fasting_logs — 2 concluídos de 16h + 1 em andamento (Maria)
-- ---------------------------------------------------------------
INSERT INTO public.fasting_logs (id, user_id, start_time, end_time, target_hours, actual_hours, feeling, completed) VALUES
  ('b4000000-0000-4000-8000-000000000501', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), ((now() - interval '4 days')::date + time '20:00')::timestamptz, ((now() - interval '3 days')::date + time '12:10')::timestamptz, 16, 16.2, 'ok', true),
  ('b4000000-0000-4000-8000-000000000502', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), ((now() - interval '3 days')::date + time '21:00')::timestamptz, ((now() - interval '2 days')::date + time '13:05')::timestamptz, 16, 16.1, 'ok', true),
  ('b4000000-0000-4000-8000-000000000503', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), (now() - interval '9 hours'), NULL, 16, NULL, 'ok', false)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 6. bowel_logs e urine_logs
-- ---------------------------------------------------------------
INSERT INTO public.bowel_logs (id, user_id, bristol_type, color, volume, notes, recorded_at) VALUES
  ('b4000000-0000-4000-8000-000000000601', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 3, 'marrom', 'média', NULL, ((now() - interval '3 days')::date + time '07:20')::timestamptz),
  ('b4000000-0000-4000-8000-000000000602', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 4, 'marrom', 'média', NULL, ((now() - interval '2 days')::date + time '07:10')::timestamptz),
  ('b4000000-0000-4000-8000-000000000603', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 4, 'marrom-claro', 'pequeno', 'Após refeição com mais fibras.', ((now() - interval '1 day')::date + time '08:05')::timestamptz),
  ('b4000000-0000-4000-8000-000000000611', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 5, 'marrom', 'grande', NULL, ((now() - interval '2 days')::date + time '07:40')::timestamptz),
  ('b4000000-0000-4000-8000-000000000612', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 2, 'escuro', 'pequeno', 'Dia com pouca hidratação.', ((now() - interval '1 day')::date + time '07:50')::timestamptz)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.urine_logs (id, user_id, color, frequency, volume, notes, recorded_at) VALUES
  ('b4000000-0000-4000-8000-000000000621', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Amarelo', 7, 'média', NULL, ((now() - interval '2 days')::date + time '18:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000622', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Am. Claro', 8, 'média', 'Boa hidratação no dia.', ((now() - interval '1 day')::date + time '18:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000623', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Amarelo', 6, 'média', NULL, (now()::date + time '12:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000631', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Amarelo', 6, 'grande', NULL, ((now() - interval '2 days')::date + time '19:00')::timestamptz),
  ('b4000000-0000-4000-8000-000000000632', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Am. Escuro', 5, 'pequeno', 'Hidratação baixa no dia do treino.', ((now() - interval '1 day')::date + time '19:00')::timestamptz)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 7. mind_journals (4 diários) e mind_events (3 eventos) — Maria
-- ---------------------------------------------------------------
INSERT INTO public.mind_journals (id, user_id, mood, sadness, energy, sleep_quality, appetite, concentration, notes, journal_date, created_at) VALUES
  ('b4000000-0000-4000-8000-000000000701', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Neutro', 'Leve', 'Média', 'Regular', 'Normal', 'Boa', '[Demo] Dia corrido, mas consegui cumprir a rotina.', (now() - interval '3 days')::date, ((now() - interval '3 days')::date + time '21:30')::timestamptz),
  ('b4000000-0000-4000-8000-000000000702', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Bom', 'Alegre', 'Alta', 'Boa', 'Normal', 'Alta', '[Demo] Treino ótimo e conversa agradável com a família.', (now() - interval '2 days')::date, ((now() - interval '2 days')::date + time '21:40')::timestamptz),
  ('b4000000-0000-4000-8000-000000000703', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Ruim', 'Moderada', 'Baixa', 'Regular', 'Reduzido', 'Baixa', '[Demo] Dia estressante no trabalho, dormi tarde.', (now() - interval '1 day')::date, ((now() - interval '1 day')::date + time '22:10')::timestamptz),
  ('b4000000-0000-4000-8000-000000000704', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Bom', 'Leve', 'Média', 'Boa', 'Normal', 'Boa', '[Demo] Retomando o jejum e a hidratação.', now()::date, (now()::date + time '20:30')::timestamptz)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.mind_events (id, user_id, event_type, title, description, intensity, event_date, created_at) VALUES
  ('b4000000-0000-4000-8000-000000000711', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'trabalho', '[Demo] Apresentação de projeto', 'Reunião com a diretoria; nervosismo antes, mas foi bem.', 3, ((now() - interval '2 days')::date + time '15:00')::timestamptz, ((now() - interval '2 days')::date + time '15:20')::timestamptz),
  ('b4000000-0000-4000-8000-000000000712', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'família', '[Demo] Discussão em casa', 'Atrito no fim da noite, resolvido no dia seguinte.', 4, ((now() - interval '1 day')::date + time '22:00')::timestamptz, ((now() - interval '1 day')::date + time '22:15')::timestamptz),
  ('b4000000-0000-4000-8000-000000000713', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'saúde', '[Demo] Consulta com a nutricionista', 'Consulta de acompanhamento com ajuste no plano alimentar.', 2, (now()::date + time '10:00')::timestamptz, (now()::date + time '10:30')::timestamptz)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 8. workout_plans + workout_sessions + workout_exercises — Pedro
-- ---------------------------------------------------------------
INSERT INTO public.workout_plans (id, user_id, name, description, is_active) VALUES
  ('b4000000-0000-4000-8000-000000000801', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'Hipertrofia ABC — [Demo]', 'Plano de exemplo focado em hipertrofia (seg/qua/sex).', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.workout_sessions (id, user_id, plan_id, name, started_at, finished_at, notes) VALUES
  ('b4000000-0000-4000-8000-000000000811', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'b4000000-0000-4000-8000-000000000801', 'Treino A — Peito e tríceps [Demo]', ((now() - interval '6 days')::date + time '07:00')::timestamptz, ((now() - interval '6 days')::date + time '08:05')::timestamptz, '[Demo] Boa energia, progressão de carga no supino.'),
  ('b4000000-0000-4000-8000-000000000812', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'b4000000-0000-4000-8000-000000000801', 'Treino B — Costas e bíceps [Demo]', ((now() - interval '4 days')::date + time '07:00')::timestamptz, ((now() - interval '4 days')::date + time '08:10')::timestamptz, '[Demo] Pegada firme na puxada; remada com carga estável.'),
  ('b4000000-0000-4000-8000-000000000813', (SELECT id FROM public.profiles WHERE email = 'pedro.almeida@demo.taoli'), 'b4000000-0000-4000-8000-000000000801', 'Treino C — Pernas [Demo]', ((now() - interval '2 days')::date + time '07:00')::timestamptz, ((now() - interval '2 days')::date + time '08:15')::timestamptz, '[Demo] Agachamento com amplitude completa.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.workout_exercises (id, session_id, name, sets, reps, weight_kg, notes, order_index) VALUES
  -- Treino A
  ('b4000000-0000-4000-8000-000000000821', 'b4000000-0000-4000-8000-000000000811', 'Supino Reto com Barra', 4, 10, 40, 'Progressão de 2,5 kg.', 1),
  ('b4000000-0000-4000-8000-000000000822', 'b4000000-0000-4000-8000-000000000811', 'Supino Inclinado com Halteres', 3, 12, 18, NULL, 2),
  ('b4000000-0000-4000-8000-000000000823', 'b4000000-0000-4000-8000-000000000811', 'Crucifixo na Máquina', 3, 12, 25, NULL, 3),
  ('b4000000-0000-4000-8000-000000000824', 'b4000000-0000-4000-8000-000000000811', 'Tríceps na Polia', 3, 12, 30, NULL, 4),
  -- Treino B
  ('b4000000-0000-4000-8000-000000000825', 'b4000000-0000-4000-8000-000000000812', 'Puxada Alta na Polia', 4, 12, 45, NULL, 1),
  ('b4000000-0000-4000-8000-000000000826', 'b4000000-0000-4000-8000-000000000812', 'Remada Curvada com Barra', 4, 10, 35, 'Foco na escápula.', 2),
  ('b4000000-0000-4000-8000-000000000827', 'b4000000-0000-4000-8000-000000000812', 'Remada Unilateral com Halter', 3, 12, 20, NULL, 3),
  ('b4000000-0000-4000-8000-000000000828', 'b4000000-0000-4000-8000-000000000812', 'Rosca Direta com Barra', 3, 12, 18, NULL, 4),
  -- Treino C
  ('b4000000-0000-4000-8000-000000000829', 'b4000000-0000-4000-8000-000000000813', 'Agachamento Livre', 4, 10, 50, NULL, 1),
  ('b4000000-0000-4000-8000-00000000082a', 'b4000000-0000-4000-8000-000000000813', 'Leg Press 45°', 4, 12, 120, NULL, 2),
  ('b4000000-0000-4000-8000-00000000082b', 'b4000000-0000-4000-8000-000000000813', 'Cadeira Extensora', 3, 12, 40, NULL, 3),
  ('b4000000-0000-4000-8000-00000000082c', 'b4000000-0000-4000-8000-000000000813', 'Panturrilha em Pé', 4, 15, 60, NULL, 4)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- 9. diet_plans + diet_plan_items — "Cutting — Demo" (Maria)
-- ---------------------------------------------------------------
INSERT INTO public.diet_plans (id, user_id, name, time, order_index, created_by) VALUES
  ('b4000000-0000-4000-8000-000000000901', (SELECT id FROM public.profiles WHERE email = 'maria.silva@demo.taoli'), 'Cutting — Demo', '', 0, (SELECT id FROM public.profiles WHERE email = 'ana.nutri@demo.taoli'))
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.diet_plan_items (id, plan_id, description, quantity, calories, carbs_g, protein_g, fat_g, fibers_g, sodium_mg, allergens) VALUES
  ('b4000000-0000-4000-8000-000000000911', 'b4000000-0000-4000-8000-000000000901', 'Omelete de claras com aveia e frutas vermelhas', '1 porção (250g)', 320, 30, 26, 10, 4, 180, NULL),
  ('b4000000-0000-4000-8000-000000000912', 'b4000000-0000-4000-8000-000000000901', 'Frango grelhado com arroz integral e brócolis', '1 prato (380g)', 520, 50, 45, 12, 6, 320, NULL),
  ('b4000000-0000-4000-8000-000000000913', 'b4000000-0000-4000-8000-000000000901', 'Iogurte natural com castanhas e chia', '1 copo (180g)', 230, 14, 12, 13, 3, 60, 'Castanhas'),
  ('b4000000-0000-4000-8000-000000000914', 'b4000000-0000-4000-8000-000000000901', 'Salmão assado com salada e batata-doce', '1 prato (350g)', 470, 28, 36, 22, 5, 290, 'Peixe')
ON CONFLICT (id) DO NOTHING;
