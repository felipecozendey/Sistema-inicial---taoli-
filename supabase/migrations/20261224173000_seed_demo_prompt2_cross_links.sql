-- ============================================================================
-- Prompt 2 — Profissionais como pacientes de outros profissionais + dados
-- pessoais (tarefas, hábitos, estudos, finanças, saúde) para Ana e Carlos.
--
-- Tudo idempotente (IDs fixos + ON CONFLICT DO NOTHING) e marcado como
-- [Demo]. Não altera nem apaga dados existentes (master, pacientes, etc).
-- IDs reais descobertos por query:
--   Ana    = a1000000-0000-4000-8000-000000000001 (ana.nutri@demo.taoli)
--   Carlos = a1000000-0000-4000-8000-000000000002 (carlos.edf@demo.taoli)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- (1) Vínculos cruzados: Ana como paciente de Carlos e Carlos como paciente
--     da Ana, com as colunas desnormalizadas preenchidas com os dados reais.
-- ----------------------------------------------------------------------------
INSERT INTO public.professional_patients
  (id, professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
VALUES
  ('e1000000-0000-4000-8000-000000000001'::uuid,
   'a1000000-0000-4000-8000-000000000002'::uuid, -- Carlos é o profissional
   'a1000000-0000-4000-8000-000000000001'::uuid, -- Ana é a paciente
   'Dra. Ana Beatriz',
   'ana.nutri@demo.taoli',
   '(11) 99323-4567',
   '1990-04-12',
   'active', true)
ON CONFLICT (professional_id, patient_id) DO NOTHING;

INSERT INTO public.professional_patients
  (id, professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
VALUES
  ('e1000000-0000-4000-8000-000000000002'::uuid,
   'a1000000-0000-4000-8000-000000000001'::uuid, -- Ana é a profissional
   'a1000000-0000-4000-8000-000000000002'::uuid, -- Carlos é o paciente
   'Dr. Carlos Mendes',
   'carlos.edf@demo.taoli',
   '(11) 99445-7788',
   '1988-09-25',
   'active', true)
ON CONFLICT (professional_id, patient_id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- (3) Segurança: perfis de Ana e Carlos com username nunca null
--     (username null derruba a aba Perfil). Idempotente: só preenche se null.
-- ----------------------------------------------------------------------------
UPDATE public.profiles p
SET username = split_part(p.email, '@', 1)
WHERE p.id IN (
    'a1000000-0000-4000-8000-000000000001'::uuid,
    'a1000000-0000-4000-8000-000000000002'::uuid
  )
  AND p.username IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.profiles q WHERE q.username = split_part(p.email, '@', 1)
  );

-- ----------------------------------------------------------------------------
-- (2a) Tarefas pessoais — 8 para cada (2 vencendo hoje, 4 nos próximos dias,
--      2 concluídas nos últimos 7 dias), prioridades variadas.
-- ----------------------------------------------------------------------------
INSERT INTO public.tasks
  (id, user_id, title, description, type, completed, due_date, scheduled_date,
   energy_level, estimated_time, priority, tags, tag_ids, subtasks)
VALUES
  -- Ana (Nutrição)
  ('a5000000-0000-4000-8000-000000000001'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Preparar plano alimentar da Maria Silva', 'Revisar anamnese e montar o cardápio da semana.', 'task', false,
   current_date::timestamptz + interval '12 hours', current_date::timestamptz, 3, 60, 'high',
   ARRAY['[Demo]'], '{}', '[{"id":"st-ana-1","title":"Revisar exames","completed":true},{"id":"st-ana-2","title":"Montar cardápio","completed":false}]'::jsonb),
  ('a5000000-0000-4000-8000-000000000002'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Responder e-mails de pacientes', 'Dúvidas sobre dietas e agendamentos.', 'task', false,
   current_date::timestamptz + interval '18 hours', current_date::timestamptz, 2, 30, 'medium',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000003'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Atualizar anamnese da Fernanda Lima', 'Trazer dados de peso e medidas para o prontuário.', 'task', false,
   (current_date + 2)::timestamptz + interval '12 hours', (current_date + 2)::timestamptz, 2, 45, 'medium',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000004'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Conferir estoque de suplementos do consultório', 'Fazer pedido do que estiver acabando.', 'task', false,
   (current_date + 3)::timestamptz + interval '12 hours', (current_date + 3)::timestamptz, 1, 30, 'low',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000005'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Agendar retorno do João Santos', 'Ligar e confirmar horário da próxima consulta.', 'task', false,
   (current_date + 4)::timestamptz + interval '12 hours', (current_date + 4)::timestamptz, 3, 15, 'high',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000006'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Ler artigo sobre jejum intermitente', 'Literatura recente para atualizar condutas.', 'task', false,
   (current_date + 5)::timestamptz + interval '12 hours', (current_date + 5)::timestamptz, 1, 40, 'low',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000007'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Conferir agenda da semana', 'Organizar consultas e blocos de atendimento.', 'task', true,
   (current_date - 2)::timestamptz + interval '12 hours', (current_date - 2)::timestamptz, 2, 30, 'medium',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000008'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Organizar planilhas de atendimento', 'Consolidar atendimentos do mês para a contabilidade.', 'task', true,
   (current_date - 6)::timestamptz + interval '12 hours', (current_date - 6)::timestamptz, 2, 50, 'low',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  -- Carlos (Educação Física)
  ('a5000000-0000-4000-8000-000000000101'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Montar treino semanal da Fernanda Lima', 'Ajustar cargas e exercícios da semana.', 'task', false,
   current_date::timestamptz + interval '10 hours', current_date::timestamptz, 3, 45, 'high',
   ARRAY['[Demo]'], '{}', '[{"id":"st-car-1","title":"Revisar última ficha","completed":false}]'::jsonb),
  ('a5000000-0000-4000-8000-000000000102'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Registrar avaliações físicas do Rafael Ferreira', 'Medidas e testes de força.', 'task', false,
   current_date::timestamptz + interval '16 hours', current_date::timestamptz, 2, 40, 'medium',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000103'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Revisar ficha de treino do Pedro Almeida', 'Progredir cargas do hipertrofia.', 'task', false,
   (current_date + 2)::timestamptz + interval '10 hours', (current_date + 2)::timestamptz, 2, 30, 'medium',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000104'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Comprar faixas elásticas e acessórios', 'Material de apoio para as aulas.', 'task', false,
   (current_date + 3)::timestamptz + interval '10 hours', (current_date + 3)::timestamptz, 1, 30, 'low',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000105'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Planejar aulas de funcional da semana', 'Definir circuitos e estações.', 'task', false,
   (current_date + 4)::timestamptz + interval '10 hours', (current_date + 4)::timestamptz, 3, 60, 'high',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000106'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Assistir aula sobre periodização', 'Curso online em andamento.', 'task', false,
   (current_date + 5)::timestamptz + interval '10 hours', (current_date + 5)::timestamptz, 1, 50, 'low',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000107'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Confirmar horários com os alunos', 'Mensagens de confirmação para a semana.', 'task', true,
   (current_date - 3)::timestamptz + interval '10 hours', (current_date - 3)::timestamptz, 2, 20, 'medium',
   ARRAY['[Demo]'], '{}', '[]'::jsonb),
  ('a5000000-0000-4000-8000-000000000108'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Atualizar planilha de medidas dos alunos', 'Registrar evolução do último mês.', 'task', true,
   (current_date - 5)::timestamptz + interval '10 hours', (current_date - 5)::timestamptz, 2, 35, 'low',
   ARRAY['[Demo]'], '{}', '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- (2b) Hábitos pessoais — 2 para cada, com title, week_days e completions.
-- ----------------------------------------------------------------------------
INSERT INTO public.habits
  (id, user_id, title, icon, frequency, week_days, weekly_goal, completions, escudos)
VALUES
  ('a6000000-0000-4000-8000-000000000001'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Beber 2L de água', '💧', 'daily', '{0,1,2,3,4,5,6}', 7,
   ARRAY[(current_date)::text, (current_date - 1)::text, (current_date - 2)::text], 2),
  ('a6000000-0000-4000-8000-000000000002'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   '[Demo] Alongamento de 10 min', '🧘', 'weekly', '{2,4,6}', 3,
   ARRAY[(current_date - 2)::text], 2),
  ('a6000000-0000-4000-8000-000000000101'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Treino de força próprio', '🏋️', 'daily', '{1,2,3,4,5}', 5,
   ARRAY[(current_date - 1)::text, (current_date - 3)::text], 2),
  ('a6000000-0000-4000-8000-000000000102'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   '[Demo] Dormir 8 horas', '😴', 'weekly', '{1,2,3,4,5}', 5,
   ARRAY[(current_date - 1)::text], 2)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- (2c) Estudos — decks e flashcards. A tabela decks não tem user_id (é
--      global); o dono é indicado pelo prefixo [Demo] + nome no título.
-- ----------------------------------------------------------------------------
INSERT INTO public.decks (id, title, emoji, color)
VALUES
  ('a7000000-0000-4000-8000-000000000001'::uuid, 'Nutrição Clínica — [Demo]', '🥗', '#58CC02'),
  ('a7000000-0000-4000-8000-000000000002'::uuid, 'Bioquímica — [Demo]', '🔬', '#1CB0F6'),
  ('a7000000-0000-4000-8000-000000000101'::uuid, 'Treinamento de Força — [Demo]', '🏋️', '#FF9600'),
  ('a7000000-0000-4000-8000-000000000102'::uuid, 'Anatomia — [Demo]', '🦴', '#CE82FF')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.flashcards (id, deck_id, front, back, next_review_date, interval, ease_factor)
VALUES
  -- Deck Ana 1: Nutrição Clínica (3 vencidos)
  ('a8000000-0000-4000-8000-000000000001'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'Qual a fórmula de Harris-Benedict?', 'Equação para estimar a taxa metabólica basal a partir de peso, altura, idade e sexo.', now() - interval '1 day', 1, 2.5),
  ('a8000000-0000-4000-8000-000000000002'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'O que é saciedade e quais fibras aumentam?', 'Sensação de plenitude pós-refeição; fibras solúveis como psyllium, aveia e pectina aumentam a saciedade.', now() - interval '2 hours', 0, 2.5),
  ('a8000000-0000-4000-8000-000000000003'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'Quando indicar suplementação de vitamina D?', 'Níveis séricos abaixo de 20 ng/mL, com exposição solar insuficiente ou fatores de risco.', now() - interval '3 days', 3, 2.3),
  ('a8000000-0000-4000-8000-000000000004'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'Diferença entre ômega-3 e ômega-6?', 'O ômega-3 é anti-inflamatório (peixes, linhaça); o ômega-6, em excesso, é pró-inflamatório (óleos vegetais).', now() + interval '2 days', 2, 2.5),
  ('a8000000-0000-4000-8000-000000000005'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'Qual a recomendação diária de proteína para adultos ativos?', '1,2 a 2,0 g por kg de peso corporal, dependendo do tipo e intensidade do treino.', now() + interval '4 days', 4, 2.6),
  ('a8000000-0000-4000-8000-000000000006'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'O que é índice glicêmico?', 'Velocidade com que o carboidrato do alimento eleva a glicemia (escala de 0 a 100, glicose = 100).', now() + interval '6 days', 5, 2.6),
  ('a8000000-0000-4000-8000-000000000007'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'Quando usar creatina na nutrição esportiva?', '3 a 5 g/dia de monohidratada, para ganho de força e massa magra, com carga ou dose direta.', now() + interval '8 days', 6, 2.7),
  ('a8000000-0000-4000-8000-000000000008'::uuid, 'a7000000-0000-4000-8000-000000000001'::uuid,
   'Sinais de desidratação leve?', 'Sede, urina escura, dor de cabeça leve e redução do desempenho físico.', now() + interval '10 days', 7, 2.7),
  -- Deck Ana 2: Bioquímica (2 vencidos)
  ('a8000000-0000-4000-8000-000000000011'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'O que é glicólise?', 'Via metabólica que degrada a glicose em piruvato, gerando 2 ATP líquidos.', now() - interval '1 day', 1, 2.5),
  ('a8000000-0000-4000-8000-000000000012'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'Função do ciclo de Krebs?', 'Oxidar acetil-CoA e produzir NADH e FADH2 para a cadeia respiratória.', now() - interval '6 hours', 0, 2.5),
  ('a8000000-0000-4000-8000-000000000013'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'O que é lipólise?', 'Quebra dos triglicerídeos em glicerol e ácidos graxos livres para gerar energia.', now() + interval '3 days', 2, 2.5),
  ('a8000000-0000-4000-8000-000000000014'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'Papel da insulina no metabolismo?', 'Hormônio anabólico: promove captação de glicose e síntese de glicogênio e gordura.', now() + interval '5 days', 4, 2.6),
  ('a8000000-0000-4000-8000-000000000015'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'O que são corpos cetônicos?', 'Combustíveis alternativos ao cérebro produzidos no jejum prolongado (acetona, acetoacetato, beta-hidroxibutirato).', now() + interval '7 days', 5, 2.6),
  ('a8000000-0000-4000-8000-000000000016'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'Onde ocorre a beta-oxidação?', 'Na mitocôndria, oxidando ácidos graxos em acetil-CoA.', now() + interval '9 days', 6, 2.7),
  ('a8000000-0000-4000-8000-000000000017'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'Função do glutation?', 'Principal antioxidante intracelular; protege as células do estresse oxidativo.', now() + interval '11 days', 7, 2.7),
  ('a8000000-0000-4000-8000-000000000018'::uuid, 'a7000000-0000-4000-8000-000000000002'::uuid,
   'Diferença entre ATP e ADP?', 'ATP tem 3 fosfatos e armazena energia; ao perder um, vira ADP liberando energia para a célula.', now() + interval '12 days', 8, 2.8),
  -- Deck Carlos 1: Treinamento de Força (3 vencidos)
  ('a8000000-0000-4000-8000-000000000101'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'O que é sobrecarga progressiva?', 'Aumentar gradualmente carga, volume ou dificuldade para continuar gerando adaptações.', now() - interval '1 day', 1, 2.5),
  ('a8000000-0000-4000-8000-000000000102'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'Faixa de repetições para hipertrofia?', 'Em geral 6 a 12 repetições por série, próximo à falha.', now() - interval '2 hours', 0, 2.5),
  ('a8000000-0000-4000-8000-000000000103'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'O que é RIR?', 'Repetições em Reserva: quantas repetições ainda faltariam até a falha na série.', now() - interval '4 days', 3, 2.3),
  ('a8000000-0000-4000-8000-000000000104'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'Descanso ideal entre séries de força?', '2 a 5 minutos para força máxima; 60 a 90 segundos para hipertrofia.', now() + interval '2 days', 2, 2.5),
  ('a8000000-0000-4000-8000-000000000105'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'O que é periodização ondulatória?', 'Variar volume e intensidade ao longo da semana/mesociclo para gerar estímulo e recuperação.', now() + interval '4 days', 4, 2.6),
  ('a8000000-0000-4000-8000-000000000106'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'Diferença entre força máxima e potência?', 'Força máxima é a maior força gerada; potência é força x velocidade (tempo).', now() + interval '6 days', 5, 2.6),
  ('a8000000-0000-4000-8000-000000000107'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'Benefício do treino excêntrico?', 'Maior estímulo à hipertrofia e ao controle motor, com dano muscular controlado.', now() + interval '8 days', 6, 2.7),
  ('a8000000-0000-4000-8000-000000000108'::uuid, 'a7000000-0000-4000-8000-000000000101'::uuid,
   'Quando programar um deload?', 'A cada 4 a 8 semanas ou quando o desempenho cai e os marcadores de fadiga sobem.', now() + interval '10 days', 7, 2.7),
  -- Deck Carlos 2: Anatomia (2 vencidos)
  ('a8000000-0000-4000-8000-000000000111'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'Qual músculo é o principal extensor do cotovelo?', 'O tríceps braquial (três cabeças: longa, lateral e medial).', now() - interval '1 day', 1, 2.5),
  ('a8000000-0000-4000-8000-000000000112'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'O que faz o músculo deltoide?', 'Abdução do ombro; porções anterior e posterior flexionam e estendem o ombro.', now() - interval '5 hours', 0, 2.5),
  ('a8000000-0000-4000-8000-000000000113'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'Quais músculos formam o "core"?', 'Reto abdominal, oblíquos, transverso do abdômen e multífidos, entre outros estabilizadores.', now() + interval '3 days', 2, 2.5),
  ('a8000000-0000-4000-8000-000000000114'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'Ação do glúteo máximo?', 'Extensão e rotação externa do quadril; potente no agachamento e levantamento terra.', now() + interval '5 days', 4, 2.6),
  ('a8000000-0000-4000-8000-000000000115'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'O que é o manguito rotador?', 'Conjunto de 4 músculos (supraespinhal, infraespinhal, subescapular e redondo menor) que estabilizam o ombro.', now() + interval '7 days', 5, 2.6),
  ('a8000000-0000-4000-8000-000000000116'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'Qual a origem do reto femoral?', 'Espinha ilíaca anteroinferior; é o único do quadríceps que cruza o quadril.', now() + interval '9 days', 6, 2.7),
  ('a8000000-0000-4000-8000-000000000117'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'Função do gastrocnêmio?', 'Flexão plantar do tornozelo e flexão do joelho; ativo em saltos e corridas.', now() + interval '11 days', 7, 2.7),
  ('a8000000-0000-4000-8000-000000000118'::uuid, 'a7000000-0000-4000-8000-000000000102'::uuid,
   'O que é o músculo eretor da espinha?', 'Coluna de músculos paravertebrais que estendem e estabilizam a coluna.', now() + interval '12 days', 8, 2.8)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- (2d) Finanças — categorias demo por usuário + 8 transações no mês atual.
-- ----------------------------------------------------------------------------
INSERT INTO public.finance_categories (id, user_id, name, type, color, icon)
VALUES
  ('aa000000-0000-4000-8000-000000000001'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid, 'Atendimentos', 'income',  '#58CC02', '🥗'),
  ('aa000000-0000-4000-8000-000000000002'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid, 'Suplementos',  'expense', '#FF9600', '💊'),
  ('aa000000-0000-4000-8000-000000000003'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid, 'Aluguel',      'expense', '#1CB0F6', '🏠'),
  ('aa000000-0000-4000-8000-000000000004'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid, 'Materiais',    'expense', '#CE82FF', '📦'),
  ('aa000000-0000-4000-8000-000000000101'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid, 'Personal',     'income',  '#58CC02', '🏋️'),
  ('aa000000-0000-4000-8000-000000000102'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid, 'Equipamentos', 'expense', '#FF9600', '🏋️'),
  ('aa000000-0000-4000-8000-000000000103'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid, 'Aluguel',      'expense', '#1CB0F6', '🏠'),
  ('aa000000-0000-4000-8000-000000000104'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid, 'Materiais',    'expense', '#CE82FF', '📦')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.transactions
  (id, user_id, description, amount, type, category, date, status, is_fixed)
VALUES
  -- Ana
  ('a9000000-0000-4000-8000-000000000001'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Consulta — Maria Silva', 180.00, 'income', 'Atendimentos', (date_trunc('month', current_date) + interval '2 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000002'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Consulta — Fernanda Lima', 220.00, 'income', 'Atendimentos', (date_trunc('month', current_date) + interval '7 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000003'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Aluguel do consultório', 900.00, 'expense', 'Aluguel', (date_trunc('month', current_date) + interval '4 days')::date, 'completed', true),
  ('a9000000-0000-4000-8000-000000000004'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Compra de suplementos para revenda', 350.00, 'expense', 'Suplementos', (date_trunc('month', current_date) + interval '9 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000005'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Material de escritório e impressos', 85.00, 'expense', 'Materiais', (date_trunc('month', current_date) + interval '11 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000006'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Consulta — João Santos', 180.00, 'income', 'Atendimentos', (date_trunc('month', current_date) + interval '14 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000007'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Assinatura de revista científica', 49.90, 'expense', 'Materiais', (date_trunc('month', current_date) + interval '17 days')::date, 'pending', false),
  ('a9000000-0000-4000-8000-000000000008'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Software de planilhas de dietas', 29.90, 'expense', 'Materiais', (date_trunc('month', current_date) + interval '19 days')::date, 'pending', true),
  -- Carlos
  ('a9000000-0000-4000-8000-000000000101'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Personal — Rafael Ferreira', 240.00, 'income', 'Personal', (date_trunc('month', current_date) + interval '1 day')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000102'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Personal — Pedro Almeida', 200.00, 'income', 'Personal', (date_trunc('month', current_date) + interval '5 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000103'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Aluguel de sala na academia', 600.00, 'expense', 'Aluguel', (date_trunc('month', current_date) + interval '4 days')::date, 'completed', true),
  ('a9000000-0000-4000-8000-000000000104'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Kettlebell 16 kg', 280.00, 'expense', 'Equipamentos', (date_trunc('month', current_date) + interval '8 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000105'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Faixas elásticas e acessórios', 120.00, 'expense', 'Materiais', (date_trunc('month', current_date) + interval '10 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000106'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Personal — Fernanda Lima', 240.00, 'income', 'Personal', (date_trunc('month', current_date) + interval '13 days')::date, 'completed', false),
  ('a9000000-0000-4000-8000-000000000107'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Curso online de periodização', 199.00, 'expense', 'Materiais', (date_trunc('month', current_date) + interval '15 days')::date, 'pending', false),
  ('a9000000-0000-4000-8000-000000000108'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Combustível para deslocamentos', 150.00, 'expense', 'Materiais', (date_trunc('month', current_date) + interval '18 days')::date, 'pending', false)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- (2e) Saúde leve — 2 body_metrics, 2 meal_logs e 1 fasting_log por profissional.
-- ----------------------------------------------------------------------------
INSERT INTO public.body_metrics
  (id, user_id, weight_kg, height_cm, body_fat_pct, muscle_mass_kg, recorded_at)
VALUES
  ('ab000000-0000-4000-8000-000000000001'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   64.2, 167, 24.5, 42.0, now() - interval '30 days'),
  ('ab000000-0000-4000-8000-000000000002'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   63.8, 167, 24.1, 42.3, now() - interval '3 days'),
  ('ab000000-0000-4000-8000-000000000101'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   82.5, 178, 18.2, 61.0, now() - interval '28 days'),
  ('ab000000-0000-4000-8000-000000000102'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   81.9, 178, 17.9, 61.4, now() - interval '4 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.meal_logs
  (id, user_id, meal_type, food_name, quantity, unit, calories, protein, carbs, fat, logged_at)
VALUES
  ('ac000000-0000-4000-8000-000000000001'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Café da Manhã', 'Iogurte natural com granola e frutas', 200, 'g', 320, 14, 42, 9, now() - interval '12 hours'),
  ('ac000000-0000-4000-8000-000000000002'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   'Almoço', 'Frango grelhado com arroz integral e salada', 400, 'g', 580, 42, 55, 18, now() - interval '6 hours'),
  ('ac000000-0000-4000-8000-000000000101'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Café da Manhã', 'Omelete com pão integral', 250, 'g', 380, 24, 32, 16, now() - interval '11 hours'),
  ('ac000000-0000-4000-8000-000000000102'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   'Lanche', 'Whey protein com banana', 300, 'ml', 260, 28, 30, 3, now() - interval '4 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.fasting_logs
  (id, user_id, start_time, end_time, target_hours, actual_hours, feeling, completed)
VALUES
  ('ad000000-0000-4000-8000-000000000001'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid,
   now() - interval '16 hours', now() - interval '40 minutes', 16, 15.3, 'ok', true),
  ('ad000000-0000-4000-8000-000000000101'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid,
   now() - interval '14 hours', now() - interval '25 minutes', 14, 13.6, 'ok', true)
ON CONFLICT (id) DO NOTHING;
