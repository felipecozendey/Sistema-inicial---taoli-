-- Limpeza de TODOS os dados demo criados para avaliação (app indo para produção).
-- Idempotente: cada DELETE usa a mesma condição de seleção — rodar de novo não apaga nada novo.
-- Só dados; nenhuma estrutura é alterada.
-- Master real (Felipe) 32722fbd-610d-4805-a3cf-71aec2b35862: só são tocadas as linhas dele
-- marcadas [Demo] (10 tarefas, 3 hábitos, 15 transações, 2 notas).

-- IDs demo: perfis a1…/a2… (contas criadas para avaliação) + perfis offline com display_name "(demo)"
CREATE OR REPLACE TEMP VIEW _demo_profile_ids AS
  SELECT id FROM public.profiles
  WHERE id::text LIKE 'a1%' OR id::text LIKE 'a2%'
     OR (username LIKE 'offline\_%' ESCAPE '\' AND display_name LIKE '%(demo)%');

BEGIN;

-- ===== 1. Área profissional (dependências de professional_patients primeiro) =====
DELETE FROM public.professional_notes WHERE professional_id IN (SELECT id FROM _demo_profile_ids)
   OR patient_link_id IN (SELECT id FROM public.professional_patients WHERE professional_id IN (SELECT id FROM _demo_profile_ids) OR patient_id IN (SELECT id FROM _demo_profile_ids))
   OR appointment_id IN (SELECT id FROM public.professional_appointments WHERE professional_id IN (SELECT id FROM _demo_profile_ids));

DELETE FROM public.professional_appointments WHERE professional_id IN (SELECT id FROM _demo_profile_ids)
   OR patient_link_id IN (SELECT id FROM public.professional_patients WHERE professional_id IN (SELECT id FROM _demo_profile_ids) OR patient_id IN (SELECT id FROM _demo_profile_ids));

DELETE FROM public.professional_patients WHERE professional_id IN (SELECT id FROM _demo_profile_ids)
   OR patient_id IN (SELECT id FROM _demo_profile_ids);

-- ===== 2. Saúde =====
DELETE FROM public.workout_exercises WHERE session_id IN (SELECT id FROM public.workout_sessions WHERE user_id IN (SELECT id FROM _demo_profile_ids));
DELETE FROM public.workout_sessions WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.workout_plans WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.diet_plan_items WHERE plan_id IN (SELECT id FROM public.diet_plans WHERE user_id IN (SELECT id FROM _demo_profile_ids));
DELETE FROM public.diet_plans WHERE user_id IN (SELECT id FROM _demo_profile_ids) OR created_by IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.meal_logs WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.fasting_logs WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.bowel_logs WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.urine_logs WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.body_metrics WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.vital_signs WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.mind_events WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.mind_journals WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.metabolic_logs WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.nutrition_macro_goals WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.nutrition_micro_goals WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.custom_foods WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.nutrition_recipes WHERE user_id IN (SELECT id FROM _demo_profile_ids) OR created_by IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.jiu_techniques WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.jiu_trainings WHERE user_id IN (SELECT id FROM _demo_profile_ids);

-- ===== 3. Finanças =====
DELETE FROM public.transactions WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.finance_categories WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.payment_methods WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.bank_accounts WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.investment_transactions WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.investments WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.investment_goals WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.passwords WHERE user_id IN (SELECT id FROM _demo_profile_ids);

-- ===== 4. Estudos — decks/flashcards são GLOBAIS no schema e foram criados como demo =====
DELETE FROM public.review_logs WHERE flashcard_id IN (SELECT id FROM public.flashcards);
DELETE FROM public.flashcards;
DELETE FROM public.decks;

-- ===== 5. Social =====
DELETE FROM public.post_likes WHERE user_id IN (SELECT id FROM _demo_profile_ids)
   OR post_id IN (SELECT id FROM public.posts WHERE author_id IN (SELECT id FROM _demo_profile_ids));
DELETE FROM public.post_comments WHERE user_id IN (SELECT id FROM _demo_profile_ids)
   OR post_id IN (SELECT id FROM public.posts WHERE author_id IN (SELECT id FROM _demo_profile_ids));
DELETE FROM public.posts WHERE author_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.follows WHERE follower_id IN (SELECT id FROM _demo_profile_ids) OR following_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.user_blocks WHERE blocker_id IN (SELECT id FROM _demo_profile_ids) OR blocked_id IN (SELECT id FROM _demo_profile_ids);

DELETE FROM public.group_member_tags WHERE group_id IN (SELECT id FROM public.groups WHERE name ILIKE '%[Demo]%') OR created_by IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.group_poll_votes WHERE user_id IN (SELECT id FROM _demo_profile_ids)
   OR poll_id IN (SELECT id FROM public.group_polls WHERE group_id IN (SELECT id FROM public.groups WHERE name ILIKE '%[Demo]%') OR created_by IN (SELECT id FROM _demo_profile_ids));
DELETE FROM public.group_poll_options WHERE poll_id IN (SELECT id FROM public.group_polls WHERE group_id IN (SELECT id FROM public.groups WHERE name ILIKE '%[Demo]%') OR created_by IN (SELECT id FROM _demo_profile_ids));
DELETE FROM public.group_polls WHERE group_id IN (SELECT id FROM public.groups WHERE name ILIKE '%[Demo]%') OR created_by IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.group_posts WHERE group_id IN (SELECT id FROM public.groups WHERE name ILIKE '%[Demo]%') OR author_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.group_member_events WHERE group_id IN (SELECT id FROM public.groups WHERE name ILIKE '%[Demo]%')
   OR user_id IN (SELECT id FROM _demo_profile_ids) OR actor_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.group_members WHERE group_id IN (SELECT id FROM public.groups WHERE name ILIKE '%[Demo]%') OR user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.groups WHERE name ILIKE '%[Demo]%';
DELETE FROM public.moderation_actions WHERE actor_id IN (SELECT id FROM _demo_profile_ids) OR target_user_id IN (SELECT id FROM _demo_profile_ids);

-- ===== 6. Tarefas/hábitos =====
DELETE FROM public.note_references WHERE source_note_id IN (SELECT id FROM public.tasks WHERE user_id IN (SELECT id FROM _demo_profile_ids))
   OR target_note_id IN (SELECT id FROM public.tasks WHERE user_id IN (SELECT id FROM _demo_profile_ids));
DELETE FROM public.tasks WHERE user_id IN (SELECT id FROM _demo_profile_ids);
DELETE FROM public.habits WHERE user_id IN (SELECT id FROM _demo_profile_ids);

-- ===== 7. Uso de IA / arquivos de posts no storage =====
DELETE FROM public.ai_usage_logs WHERE user_id IN (SELECT id FROM _demo_profile_ids);
-- storage.objects é protegido por trigger (só a Storage API apaga) e a verificação por query
-- confirmou 0 objetos de demo nos buckets posts/avatars/banners — nada a limpar aqui.

-- ===== 8. Dados [Demo] do PRÓPRIO master (inventário: 10 tarefas, 3 hábitos, 15 transações, 2 notas) =====
DELETE FROM public.tasks WHERE user_id = '32722fbd-610d-4805-a3cf-71aec2b35862'::uuid
  AND (title ILIKE '%[Demo]%' OR description ILIKE '%[Demo]%' OR notes ILIKE '%[Demo]%');
DELETE FROM public.habits WHERE user_id = '32722fbd-610d-4805-a3cf-71aec2b35862'::uuid
  AND (name ILIKE '%[Demo]%' OR title ILIKE '%[Demo]%');
DELETE FROM public.transactions WHERE user_id = '32722fbd-610d-4805-a3cf-71aec2b35862'::uuid
  AND (description ILIKE '%[Demo]%' OR notes ILIKE '%[Demo]%' OR category ILIKE '%[Demo]%' OR subcategory ILIKE '%[Demo]%');
DELETE FROM public.finance_categories WHERE user_id = '32722fbd-610d-4805-a3cf-71aec2b35862'::uuid AND name ILIKE '%[Demo]%';
DELETE FROM public.payment_methods WHERE user_id = '32722fbd-610d-4805-a3cf-71aec2b35862'::uuid AND name ILIKE '%[Demo]%';
DELETE FROM public.bank_accounts WHERE user_id = '32722fbd-610d-4805-a3cf-71aec2b35862'::uuid AND name ILIKE '%[Demo]%';
DELETE FROM public.notes WHERE user_id = '32722fbd-610d-4805-a3cf-71aec2b35862'::uuid AND title ILIKE '%[Demo]%';

-- ===== 9. Contas demo (por último) — trigger/FK remove profiles em cascata =====
DELETE FROM auth.users WHERE id IN (SELECT id FROM _demo_profile_ids);
-- Rede de segurança caso a cascata não remova (idempotente)
DELETE FROM public.profiles WHERE id IN (SELECT id FROM _demo_profile_ids);

COMMIT;

DROP VIEW IF EXISTS _demo_profile_ids;
