-- ============================================================
-- Seed demo — Parte 3/3: Tarefas, Hábitos, Estudos, Finanças e Social
-- Usuários demo já existem (Partes 1 e 2). Nenhum usuário novo é criado aqui.
-- Tudo idempotente (IDs fixos + ON CONFLICT DO NOTHING) e marcado como [Demo].
-- ============================================================

-- ------------------------------------------------------------
-- 1. TAREFAS (usuário master)
-- ------------------------------------------------------------
insert into public.tasks (id, user_id, title, description, type, completed, date, time, days_of_week, frequency, tags, recurrence, priority)
values
  ('c6000000-0000-4000-8000-000000000001', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Revisar e-mails pendentes', 'Responder as mensagens da semana', 'task', false, current_date, '09:00', '{}', 'none', '{Trabalho}', null, 'alta'),
  ('c6000000-0000-4000-8000-000000000002', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Consulta com nutricionista', 'Levar exames recentes', 'task', false, current_date + 1, '14:00', '{}', 'none', '{Saúde}', null, 'media'),
  ('c6000000-0000-4000-8000-000000000003', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Treino de jiu-jitsu', null, 'task', false, current_date + 2, '19:30', '{}', 'none', '{Saúde}', null, 'media'),
  ('c6000000-0000-4000-8000-000000000004', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Comprar mantimentos', 'Lista no app do mercado', 'task', false, current_date + 1, '10:00', '{}', 'none', '{Casa}', null, 'baixa'),
  ('c6000000-0000-4000-8000-000000000005', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Pagar conta de luz', null, 'task', false, current_date + 3, null, '{}', 'none', '{Financeiro}', null, 'alta'),
  ('c6000000-0000-4000-8000-000000000006', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Ligação para o cliente', 'Alinhar escopo do projeto', 'task', true, current_date - 2, '11:00', '{}', 'none', '{Trabalho}', null, 'media'),
  ('c6000000-0000-4000-8000-000000000007', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Sessão de estudo de inglês', 'Unidade 5 do curso', 'task', true, current_date - 4, '20:00', '{}', 'none', '{Estudos}', null, 'baixa'),
  ('c6000000-0000-4000-8000-000000000008', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Levar o pet ao veterinário', 'Consulta de rotina', 'task', true, current_date - 6, '15:30', '{}', 'none', '{Casa}', null, 'media'),
  ('c6000000-0000-4000-8000-000000000009', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Meditação diária', '10 minutos pela manhã', 'task', false, current_date, '07:00', '{}', 'daily', '{Bem-estar}', 'daily', 'baixa'),
  ('c6000000-0000-4000-8000-00000000000a', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Academia — seg/qua/sex', 'Foco em membros superiores', 'task', false, current_date, '18:00', '{1,3,5}', 'weekly', '{Saúde}', 'weekly', 'media')
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- 2. HÁBITOS (usuário master)
-- ------------------------------------------------------------
insert into public.habits (id, user_id, name, icon, frequency, days_of_week, reminder_time)
values
  ('c7000000-0000-4000-8000-000000000001', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Beber 2L de água', '💧', 'daily', '{0,1,2,3,4,5,6}', '08:00'),
  ('c7000000-0000-4000-8000-000000000002', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Ler 20 páginas', '📚', 'daily', '{0,1,2,3,4,5,6}', '22:00'),
  ('c7000000-0000-4000-8000-000000000003', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Ir à academia', '🏋️', 'weekly', '{1,3,5}', '18:30')
on conflict (id) do nothing;

-- Micro-metas do checklist diário (tabela nutrition_micro_goals alimenta o checklist)
insert into public.nutrition_micro_goals (id, user_id, title, is_active)
values
  ('ce000000-0000-4000-8000-000000000001', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Tomar vitamina C', true),
  ('ce000000-0000-4000-8000-000000000002', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Caminhar 15 minutos', true),
  ('ce000000-0000-4000-8000-000000000003', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Evitar açúcar hoje', true)
on conflict (id) do nothing;

-- Checklist de hoje (2 de 3 marcados)
insert into public.daily_checklist (id, user_id, date, items)
values (
  'cf000000-0000-4000-8000-000000000001',
  '32722fbd-610d-4805-a3cf-71aec2b35862',
  current_date,
  jsonb_build_object(
    'ce000000-0000-4000-8000-000000000001', true,
    'ce000000-0000-4000-8000-000000000002', true,
    'ce000000-0000-4000-8000-000000000003', false
  )
)
on conflict (user_id, date) do nothing;

-- ------------------------------------------------------------
-- 3. ESTUDOS (decks, flashcards, revisões, caderno e notas)
-- ------------------------------------------------------------
insert into public.decks (id, title, emoji, color)
values
  ('d1000000-0000-4000-8000-000000000001', 'Inglês — [Demo]', '🇺🇸', '#1CB0F6'),
  ('d1000000-0000-4000-8000-000000000002', 'Concurso — [Demo]', '⚖️', '#CE82FF')
on conflict (id) do nothing;

insert into public.flashcards (id, deck_id, front, back, next_review_date, interval, ease_factor)
values
  ('d2000000-0000-4000-8000-000000000001', 'd1000000-0000-4000-8000-000000000001', 'What does "advice" mean?', 'Conselho / orientação (substantivo incontável)', now() - interval '3 days', 1, 2.5),
  ('d2000000-0000-4000-8000-000000000002', 'd1000000-0000-4000-8000-000000000001', 'Traduza: "to look forward to"', 'Estar ansioso/aguardando algo com expectativa', now() - interval '1 day', 2, 2.6),
  ('d2000000-0000-4000-8000-000000000003', 'd1000000-0000-4000-8000-000000000001', 'Qual o plural de "child"?', 'children', now(), 1, 2.5),
  ('d2000000-0000-4000-8000-000000000004', 'd1000000-0000-4000-8000-000000000001', '"Although" ou "however"?', 'Although = embora (conecta ideias opostas na mesma frase); however = no entanto (inicia nova frase)', now(), 3, 2.7),
  ('d2000000-0000-4000-8000-000000000005', 'd1000000-0000-4000-8000-000000000001', 'Traduza: "deadline"', 'Prazo final', now() + interval '1 day', 4, 2.8),
  ('d2000000-0000-4000-8000-000000000006', 'd1000000-0000-4000-8000-000000000001', 'What does "to afford" mean?', 'Ter condições financeiras de pagar algo', now() + interval '3 days', 6, 2.6),
  ('d2000000-0000-4000-8000-000000000007', 'd1000000-0000-4000-8000-000000000001', '"Make" x "Do": qual usar com "homework"?', 'Do homework (do para tarefas/atividades)', now() + interval '5 days', 8, 2.9),
  ('d2000000-0000-4000-8000-000000000008', 'd1000000-0000-4000-8000-000000000001', 'Traduza: "to apply for a job"', 'Candidatar-se a uma vaga', now() + interval '7 days', 10, 2.7),
  ('d2000000-0000-4000-8000-000000000011', 'd1000000-0000-4000-8000-000000000002', 'O que é "sine qua non"?', 'Condição indispensável; sem a qual não se pode', now() - interval '2 days', 1, 2.5),
  ('d2000000-0000-4000-8000-000000000012', 'd1000000-0000-4000-8000-000000000002', 'Diferença entre "de fato" e "defato"?', '"De fato" é a forma correta (locução adversativa)', now() - interval '1 day', 2, 2.5),
  ('d2000000-0000-4000-8000-000000000013', 'd1000000-0000-4000-8000-000000000002', 'O que são princípios da legalidade na CF/88?', 'Anterioridade, reserva legal, estrita legalidade (penal) e legalidade administrativa', now(), 1, 2.5),
  ('d2000000-0000-4000-8000-000000000014', 'd1000000-0000-4000-8000-000000000002', 'Quais órgãos compõem o Legislativo federal?', 'Congresso Nacional: Câmara dos Deputados e Senado Federal', now() + interval '1 day', 3, 2.6),
  ('d2000000-0000-4000-8000-000000000015', 'd1000000-0000-4000-8000-000000000002', 'O que é "controle difuso de constitucionalidade"?', 'Controle feito caso a caso pelo juiz, sem efeito abstrato geral', now() + interval '2 days', 4, 2.7),
  ('d2000000-0000-4000-8000-000000000016', 'd1000000-0000-4000-8000-000000000002', 'Conceito de "licitação"', 'Processo administrativo para contratar de forma justa e econômica', now() + interval '4 days', 6, 2.8),
  ('d2000000-0000-4000-8000-000000000017', 'd1000000-0000-4000-8000-000000000002', 'O que é "imputabilidade"?', 'Capacidade de responder penalmente pelo ato', now() + interval '6 days', 8, 2.6),
  ('d2000000-0000-4000-8000-000000000018', 'd1000000-0000-4000-8000-000000000002', 'Prazo prescricional geral da Fazenda Pública?', '5 anos (decadência tributária e prescrição contra a Fazenda)', now() + interval '8 days', 10, 2.9)
on conflict (id) do nothing;

-- Revisões passadas (histórico de estudo)
insert into public.review_logs (id, user_id, flashcard_id, quality, ease_factor, interval_days, reviewed_at)
values
  ('d3000000-0000-4000-8000-000000000001', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000001', 4, 2.5, 1, now() - interval '9 days'),
  ('d3000000-0000-4000-8000-000000000002', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000001', 3, 2.5, 2, now() - interval '6 days'),
  ('d3000000-0000-4000-8000-000000000003', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000002', 5, 2.6, 3, now() - interval '5 days'),
  ('d3000000-0000-4000-8000-000000000004', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000002', 4, 2.6, 4, now() - interval '2 days'),
  ('d3000000-0000-4000-8000-000000000005', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000005', 4, 2.7, 2, now() - interval '4 days'),
  ('d3000000-0000-4000-8000-000000000006', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000007', 5, 2.8, 4, now() - interval '3 days'),
  ('d3000000-0000-4000-8000-000000000007', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000011', 3, 2.5, 1, now() - interval '7 days'),
  ('d3000000-0000-4000-8000-000000000008', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000011', 2, 2.4, 2, now() - interval '3 days'),
  ('d3000000-0000-4000-8000-000000000009', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000012', 4, 2.6, 2, now() - interval '4 days'),
  ('d3000000-0000-4000-8000-00000000000a', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000013', 3, 2.5, 1, now() - interval '2 days'),
  ('d3000000-0000-4000-8000-00000000000b', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000014', 5, 2.7, 3, now() - interval '5 days'),
  ('d3000000-0000-4000-8000-00000000000c', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd2000000-0000-4000-8000-000000000018', 4, 2.8, 4, now() - interval '8 days')
on conflict (id) do nothing;

-- Caderno e notas
insert into public.notebooks (id, user_id, name, emoji, color)
values ('d4000000-0000-4000-8000-000000000001', '32722fbd-610d-4805-a3cf-71aec2b35862', 'Planejamento — [Demo]', '🗂️', '#58CC02')
on conflict (id) do nothing;

insert into public.notes (id, user_id, notebook_id, title, content, emoji)
values
  ('d4000000-0000-4000-8000-00000000000a', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd4000000-0000-4000-8000-000000000001',
   'Metas do trimestre [Demo]',
   '<h2>Metas do trimestre</h2><p><strong>Estudos:</strong> terminar o deck de inglês e revisar concursos 3x por semana.</p><ul><li>Revisar flashcards todos os dias</li><li>Terminar unidade 6 do curso</li></ul><p><strong>Financeiro:</strong> manter o orçamento do mês e investir 20% da renda.</p>',
   '🎯'),
  ('d4000000-0000-4000-8000-00000000000b', '32722fbd-610d-4805-a3cf-71aec2b35862', 'd4000000-0000-4000-8000-000000000001',
   'Rotina semanal [Demo]',
   '<h2>Rotina semanal</h2><p>Segunda a sexta: meditação às 7h, trabalho das 9h às 18h, academia em dias alternados.</p><p>Fim de semana: leitura, caminhada no parque e dia livre para a família. 🌱</p>',
   '📅')
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- 4. FINANÇAS (usuário master)
-- ------------------------------------------------------------
insert into public.finance_categories (id, user_id, name, type, color, icon)
values
  ('d5000000-0000-4000-8000-000000000001', '32722fbd-610d-4805-a3cf-71aec2b35862', 'Moradia', 'expense', '#FF9600', '🏠'),
  ('d5000000-0000-4000-8000-000000000002', '32722fbd-610d-4805-a3cf-71aec2b35862', 'Alimentação', 'expense', '#58CC02', '🍔'),
  ('d5000000-0000-4000-8000-000000000003', '32722fbd-610d-4805-a3cf-71aec2b35862', 'Transporte', 'expense', '#1CB0F6', '🚗'),
  ('d5000000-0000-4000-8000-000000000004', '32722fbd-610d-4805-a3cf-71aec2b35862', 'Lazer', 'expense', '#CE82FF', '🎬'),
  ('d5000000-0000-4000-8000-000000000005', '32722fbd-610d-4805-a3cf-71aec2b35862', 'Salário', 'income', '#FFC800', '💼')
on conflict (id) do nothing;

-- ~15 transações no mês corrente (account_id null — não há tabela de contas bancárias no schema)
insert into public.transactions (id, user_id, description, amount, type, category, date, notes, is_recurring, is_fixed, subcategory, payment_method, installments)
values
  ('d6000000-0000-4000-8000-000000000001', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Salário mensal', 6200.00, 'income', 'Salário', date_trunc('month', current_date)::date + 4, 'Crédito em conta', true, true, 'Salário CLT', 'pix', null),
  ('d6000000-0000-4000-8000-000000000002', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Projeto freelance', 950.00, 'income', 'Salário', date_trunc('month', current_date)::date + 9, 'Landing page para cliente', false, false, 'Freelance', 'pix', null),
  ('d6000000-0000-4000-8000-000000000003', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Aluguel', 1650.00, 'expense', 'Moradia', date_trunc('month', current_date)::date + 4, 'Aluguel do apartamento', true, true, 'Aluguel', 'debito', null),
  ('d6000000-0000-4000-8000-000000000004', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Supermercado', 487.35, 'expense', 'Alimentação', date_trunc('month', current_date)::date + 2, 'Compras do mês', false, false, 'Mercado', 'credito', null),
  ('d6000000-0000-4000-8000-000000000005', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Padaria', 42.90, 'expense', 'Alimentação', date_trunc('month', current_date)::date + 5, null, false, false, 'Lanches', 'debito', null),
  ('d6000000-0000-4000-8000-000000000006', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Restaurante', 118.00, 'expense', 'Alimentação', date_trunc('month', current_date)::date + 8, 'Jantar com a família', false, false, 'Restaurantes', 'credito', null),
  ('d6000000-0000-4000-8000-000000000007', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Combustível', 210.00, 'expense', 'Transporte', date_trunc('month', current_date)::date + 3, null, false, false, 'Gasolina', 'credito', null),
  ('d6000000-0000-4000-8000-000000000008', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Uber', 67.50, 'expense', 'Transporte', date_trunc('month', current_date)::date + 6, null, false, false, 'Aplicativos', 'credito', null),
  ('d6000000-0000-4000-8000-000000000009', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Cinema', 58.00, 'expense', 'Lazer', date_trunc('month', current_date)::date + 7, 'Filme em família', false, false, 'Diversão', 'credito', null),
  ('d6000000-0000-4000-8000-00000000000a', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Streaming', 55.80, 'expense', 'Lazer', date_trunc('month', current_date)::date + 10, 'Assinaturas', true, true, 'Assinaturas', 'credito', null),
  ('d6000000-0000-4000-8000-00000000000b', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Condomínio', 480.00, 'expense', 'Moradia', date_trunc('month', current_date)::date + 5, null, true, true, 'Condomínio', 'debito', null),
  ('d6000000-0000-4000-8000-00000000000c', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Feira livre', 96.40, 'expense', 'Alimentação', date_trunc('month', current_date)::date + 11, 'Frutas e verduras', false, false, 'Mercado', 'dinheiro', null),
  ('d6000000-0000-4000-8000-00000000000d', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Notebook Dell (12x de R$ 249,90)', 249.90, 'expense', 'Lazer', current_date - 5, 'Parcela 1 de 12', false, false, 'Eletrônicos', 'credito', 12),
  ('d6000000-0000-4000-8000-00000000000e', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Farmácia', 83.20, 'expense', 'Alimentação', date_trunc('month', current_date)::date + 1, 'Vitaminas', false, false, 'Saúde', 'debito', null),
  ('d6000000-0000-4000-8000-00000000000f', '32722fbd-610d-4805-a3cf-71aec2b35862', '[Demo] Venda de item usado', 180.00, 'income', 'Salário', current_date - 2, 'Venda de bicicleta antiga', false, false, 'Extra', 'pix', null)
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- 5. SOCIAL
-- ------------------------------------------------------------
-- Seguidores entre os usuários demo
insert into public.follows (id, follower_id, following_id)
values
  ('da000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000002'),
  ('da000000-0000-4000-8000-000000000002', 'a2000000-0000-4000-8000-000000000002', 'a2000000-0000-4000-8000-000000000001'),
  ('da000000-0000-4000-8000-000000000003', 'a2000000-0000-4000-8000-000000000003', 'a2000000-0000-4000-8000-000000000001'),
  ('da000000-0000-4000-8000-000000000004', 'a2000000-0000-4000-8000-000000000004', 'a2000000-0000-4000-8000-000000000005'),
  ('da000000-0000-4000-8000-000000000005', 'a2000000-0000-4000-8000-000000000005', 'a2000000-0000-4000-8000-000000000004'),
  ('da000000-0000-4000-8000-000000000006', 'a2000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000001'),
  ('da000000-0000-4000-8000-000000000007', 'a2000000-0000-4000-8000-000000000002', 'a1000000-0000-4000-8000-000000000002'),
  ('da000000-0000-4000-8000-000000000008', 'a1000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000003')
on conflict (id) do nothing;

-- 5 posts no feed
insert into public.posts (id, author_id, kind, content, image_url, is_deleted)
values
  ('d7000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000001', 'reminder', 'Bom dia, Taoli! Lembrete de hoje: hidrate-se e faça uma pausa de 5 minutos a cada hora. 💧', null, false),
  ('d7000000-0000-4000-8000-000000000002', 'a2000000-0000-4000-8000-000000000002', 'reminder', 'Completei 30 dias seguidos de meditação! Quem mais está na jornada? 🧘', null, false),
  ('d7000000-0000-4000-8000-000000000003', 'a2000000-0000-4000-8000-000000000003', 'photo', 'Registrando o progresso do treino de hoje — constância é tudo! 💪', null, false),
  ('d7000000-0000-4000-8000-000000000004', 'a2000000-0000-4000-8000-000000000004', 'reminder', 'Dica de estudo: revise os flashcards antes de dormir, a retenção melhora muito! 📚', null, false),
  ('d7000000-0000-4000-8000-000000000005', 'a2000000-0000-4000-8000-000000000005', 'photo', 'Receita da semana no plano alimentar: frango grelhado com legumes. Simples e delicioso! 🥗', null, false)
on conflict (id) do nothing;

-- 3 curtidas
insert into public.post_likes (id, post_id, user_id)
values
  ('d8000000-0000-4000-8000-000000000001', 'd7000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000002'),
  ('d8000000-0000-4000-8000-000000000002', 'd7000000-0000-4000-8000-000000000003', 'a2000000-0000-4000-8000-000000000001'),
  ('d8000000-0000-4000-8000-000000000003', 'd7000000-0000-4000-8000-000000000004', 'a2000000-0000-4000-8000-000000000005')
on conflict (id) do nothing;

-- 2 comentários
insert into public.post_comments (id, post_id, user_id, content)
values
  ('d9000000-0000-4000-8000-000000000001', 'd7000000-0000-4000-8000-000000000002', 'a2000000-0000-4000-8000-000000000003', 'Incrível! Eu estou no dia 12, vamos juntos! 🎉'),
  ('d9000000-0000-4000-8000-000000000002', 'd7000000-0000-4000-8000-000000000004', 'a2000000-0000-4000-8000-000000000001', 'Boa dica! Vou testar hoje à noite. 📖')
on conflict (id) do nothing;

-- 1 grupo com 4 membros
insert into public.groups (id, name, description, created_by, is_closed, is_deleted)
values ('db000000-0000-4000-8000-000000000001', 'Desafio 30 Dias — [Demo]', 'Grupo para acompanhar o desafio de hábitos saudáveis durante 30 dias. Compartilhe seu progresso! 💚', 'a1000000-0000-4000-8000-000000000001', false, false)
on conflict (id) do nothing;

insert into public.group_members (group_id, user_id, status, role)
values
  ('db000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000001', 'member', 'owner'),
  ('db000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000001', 'member', 'member'),
  ('db000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000002', 'member', 'member'),
  ('db000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000003', 'member', 'member')
on conflict do nothing;

-- 1 post fixado no grupo
insert into public.group_posts (id, group_id, author_id, kind, content, image_url, is_deleted, pinned_at, pinned_by)
values ('dc000000-0000-4000-8000-000000000001', 'db000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000001', 'reminder', '📌 Regras do desafio: registre o progresso todos os dias, apoie os colegas e marque os hábitos concluídos. Bora juntos!', null, false, now(), 'a1000000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

-- 1 enquete com 3 opções e votos
insert into public.group_polls (id, group_id, question, created_by, closes_at, is_deleted)
values ('dd000000-0000-4000-8000-000000000001', 'db000000-0000-4000-8000-000000000001', 'Qual horário funciona melhor para o check-in diário do grupo?', 'a1000000-0000-4000-8000-000000000001', now() + interval '7 days', false)
on conflict (id) do nothing;

insert into public.group_poll_options (id, poll_id, option_text, position)
values
  ('dd000000-0000-4000-8000-00000000000a', 'dd000000-0000-4000-8000-000000000001', 'Manhã (8h)', 1),
  ('dd000000-0000-4000-8000-00000000000b', 'dd000000-0000-4000-8000-000000000001', 'Tarde (13h)', 2),
  ('dd000000-0000-4000-8000-00000000000c', 'dd000000-0000-4000-8000-000000000001', 'Noite (20h)', 3)
on conflict (id) do nothing;

insert into public.group_poll_votes (poll_id, option_id, user_id)
values
  ('dd000000-0000-4000-8000-000000000001', 'dd000000-0000-4000-8000-00000000000a', 'a2000000-0000-4000-8000-000000000001'),
  ('dd000000-0000-4000-8000-000000000001', 'dd000000-0000-4000-8000-00000000000b', 'a2000000-0000-4000-8000-000000000002'),
  ('dd000000-0000-4000-8000-000000000001', 'dd000000-0000-4000-8000-00000000000c', 'a2000000-0000-4000-8000-000000000003'),
  ('dd000000-0000-4000-8000-000000000001', 'dd000000-0000-4000-8000-00000000000c', 'a1000000-0000-4000-8000-000000000001')
on conflict do nothing;
