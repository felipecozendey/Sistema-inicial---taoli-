-- ============================================================
-- Seed de dados de demonstração (Parte 1): usuários e vínculos
-- clínicos, agenda e notas. Tudo marcado como demo (e-mails
-- @demo.taoli). Roda como postgres, ignora RLS. Idempotente.
-- ============================================================

DO $seed$
DECLARE
  v_ana      uuid := 'a1000000-0000-4000-8000-000000000001';
  v_carlos   uuid := 'a1000000-0000-4000-8000-000000000002';
  v_maria    uuid := 'a2000000-0000-4000-8000-000000000001';
  v_joao     uuid := 'a2000000-0000-4000-8000-000000000002';
  v_fernanda uuid := 'a2000000-0000-4000-8000-000000000003';
  v_pedro    uuid := 'a2000000-0000-4000-8000-000000000004';
  v_luana    uuid := 'a2000000-0000-4000-8000-000000000005';
  v_rafael   uuid := 'a2000000-0000-4000-8000-000000000006';
  v_offline1 uuid;
  v_offline2 uuid;
  v_link_id  uuid;
BEGIN
  ----------------------------------------------------------------
  -- (1) Profissionais demo
  ----------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_ana) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_ana, '00000000-0000-0000-0000-000000000000',
      'ana.nutri@demo.taoli',
      crypt('Demo@Ana2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'Dra. Ana Beatriz', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'ana.nutri@demo.taoli',
      name = 'Dra. Ana Beatriz',
      username = 'ana.nutri',
      display_name = 'Dra. Ana Beatriz',
      bio = 'Nutricionista clínica e esportiva, CRN 8-12345. Acompanho meus pacientes com planos alimentares personalizados e foco em reeducação alimentar duradoura.',
      role = 'user',
      is_professional = true,
      status = 'active'
    WHERE id = v_ana;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_carlos) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_carlos, '00000000-0000-0000-0000-000000000000',
      'carlos.edf@demo.taoli',
      crypt('Demo@Carlos2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'Dr. Carlos Mendes', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'carlos.edf@demo.taoli',
      name = 'Dr. Carlos Mendes',
      username = 'carlos.edf',
      display_name = 'Dr. Carlos Mendes',
      bio = 'Educador físico (CREF 012345-G). Prescrição de treinos de força e reabilitação funcional para pacientes de todas as idades.',
      role = 'user',
      is_professional = true,
      status = 'active'
    WHERE id = v_carlos;
  END IF;

  ----------------------------------------------------------------
  -- (1) Pacientes demo
  ----------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_maria) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_maria, '00000000-0000-0000-0000-000000000000',
      'maria.silva@demo.taoli',
      crypt('Demo@Maria2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'Maria Silva', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'maria.silva@demo.taoli',
      name = 'Maria Silva',
      username = 'maria.silva',
      display_name = 'Maria Silva',
      bio = 'Paciente em acompanhamento nutricional e de condicionamento físico. Gosto de caminhadas e de cozinhar receitas leves.',
      role = 'user',
      is_professional = false,
      status = 'active'
    WHERE id = v_maria;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_joao) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_joao, '00000000-0000-0000-0000-000000000000',
      'joao.santos@demo.taoli',
      crypt('Demo@Joao2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'João Santos', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'joao.santos@demo.taoli',
      name = 'João Santos',
      username = 'joao.santos',
      display_name = 'João Santos',
      bio = 'Em reabilitação de joelho após lesão no futebol de fim de semana. Focado em voltar a correr.',
      role = 'user',
      is_professional = false,
      status = 'active'
    WHERE id = v_joao;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_fernanda) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_fernanda, '00000000-0000-0000-0000-000000000000',
      'fernanda.lima@demo.taoli',
      crypt('Demo@Fernanda2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'Fernanda Lima', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'fernanda.lima@demo.taoli',
      name = 'Fernanda Lima',
      username = 'fernanda.lima',
      display_name = 'Fernanda Lima',
      bio = 'Buscando mais energia no dia a dia com uma rotina de exercícios e alimentação equilibrada.',
      role = 'user',
      is_professional = false,
      status = 'active'
    WHERE id = v_fernanda;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_pedro) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_pedro, '00000000-0000-0000-0000-000000000000',
      'pedro.almeida@demo.taoli',
      crypt('Demo@Pedro2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'Pedro Almeida', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'pedro.almeida@demo.taoli',
      name = 'Pedro Almeida',
      username = 'pedro.almeida',
      display_name = 'Pedro Almeida',
      bio = 'Estudante e atleta amador de natação. Acompanhamento para melhorar a performance.',
      role = 'user',
      is_professional = false,
      status = 'active'
    WHERE id = v_pedro;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_luana) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_luana, '00000000-0000-0000-0000-000000000000',
      'luana.castro@demo.taoli',
      crypt('Demo@Luana2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'Luana Castro', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'luana.castro@demo.taoli',
      name = 'Luana Castro',
      username = 'luana.castro',
      display_name = 'Luana Castro',
      bio = 'Gestante em acompanhamento nutricional, com foco em uma gestação saudável.',
      role = 'user',
      is_professional = false,
      status = 'active'
    WHERE id = v_luana;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_rafael) THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      is_super_admin, role, aud,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current,
      phone, phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      v_rafael, '00000000-0000-0000-0000-000000000000',
      'rafael.ferreira@demo.taoli',
      crypt('Demo@Rafael2026', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('name', 'Rafael Ferreira', 'demo', true),
      false, 'authenticated', 'authenticated',
      '', '', '', '', '', NULL, '', '', ''
    );
    UPDATE public.profiles SET
      email = 'rafael.ferreira@demo.taoli',
      name = 'Rafael Ferreira',
      username = 'rafael.ferreira',
      display_name = 'Rafael Ferreira',
      bio = 'Hipertrofia e qualidade de vida depois dos 40. Treino em casa, com acompanhamento profissional.',
      role = 'user',
      is_professional = false,
      status = 'active'
    WHERE id = v_rafael;
  END IF;

  ----------------------------------------------------------------
  -- (2) Vínculos profissional × paciente
  -- Ana: Maria, João, Fernanda | Carlos: Fernanda, Pedro, Rafael
  -- Fernanda é a paciente compartilhada (multidisciplinar).
  ----------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_maria) THEN
    INSERT INTO public.professional_patients (professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
    VALUES (v_ana, v_maria, 'Maria Silva', 'maria.silva@demo.taoli', '(11) 98877-1122', '1987-03-14', 'active', false);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_joao) THEN
    INSERT INTO public.professional_patients (professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
    VALUES (v_ana, v_joao, 'João Santos', 'joao.santos@demo.taoli', '(11) 99123-4567', '1995-08-02', 'active', false);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_fernanda) THEN
    INSERT INTO public.professional_patients (professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
    VALUES (v_ana, v_fernanda, 'Fernanda Lima', 'fernanda.lima@demo.taoli', '(21) 98455-9012', '1992-11-27', 'active', true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_fernanda) THEN
    INSERT INTO public.professional_patients (professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
    VALUES (v_carlos, v_fernanda, 'Fernanda Lima', 'fernanda.lima@demo.taoli', '(21) 98455-9012', '1992-11-27', 'active', true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_pedro) THEN
    INSERT INTO public.professional_patients (professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
    VALUES (v_carlos, v_pedro, 'Pedro Almeida', 'pedro.almeida@demo.taoli', '(11) 99678-3344', '2001-05-19', 'active', false);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_rafael) THEN
    INSERT INTO public.professional_patients (professional_id, patient_id, patient_name, patient_email, patient_phone, patient_birth_date, status, is_multidisciplinary)
    VALUES (v_carlos, v_rafael, 'Rafael Ferreira', 'rafael.ferreira@demo.taoli', '(31) 98812-7788', '1979-01-30', 'active', false);
  END IF;

  ----------------------------------------------------------------
  -- (3) Pacientes OFFLINE via RPC (gera e-mail sintético
  -- @pacientes.offline; a UI nunca deve exibi-lo)
  ----------------------------------------------------------------
  v_offline1 := public.create_offline_patient(v_ana, 'Sérgio Nogueira (demo)', NULL, '(11) 97766-5544', '1966-07-22');
  v_offline2 := public.create_offline_patient(v_carlos, 'Beatriz Ramos (demo)', NULL, '(21) 96543-2211', '1974-12-05');

  ----------------------------------------------------------------
  -- (4a) Locais de atendimento
  ----------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.professional_locations WHERE professional_id = v_ana AND name = 'Clínica Vida Saudável') THEN
    INSERT INTO public.professional_locations (professional_id, name, address) VALUES
      (v_ana, 'Clínica Vida Saudável', 'Rua das Palmeiras, 320 — Sala 12, São Paulo/SP'),
      (v_ana, 'Atendimento Online (Google Meet)', 'Consulta por videochamada');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.professional_locations WHERE professional_id = v_carlos AND name = 'Studio Movimento Bem') THEN
    INSERT INTO public.professional_locations (professional_id, name, address) VALUES
      (v_carlos, 'Studio Movimento Bem', 'Av. Atlântica, 1500 — 2º andar, Rio de Janeiro/RJ'),
      (v_carlos, 'Parque do Flamengo (treino ao ar livre)', 'Setor 4, junto às quadras');
  END IF;

  ----------------------------------------------------------------
  -- (4b) Agenda: consultas passadas, de hoje e futuras
  ----------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.professional_appointments WHERE professional_id = v_ana) THEN
    -- Vínculos para referenciar patient_link_id
    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_maria;
    INSERT INTO public.professional_appointments (professional_id, patient_link_id, title, appointment_date, duration_minutes, location_name, status, notes) VALUES
      (v_ana, v_link_id, 'Consulta de retorno — avaliação do plano alimentar', NOW() - INTERVAL '9 days' + INTERVAL '10 hours', 50, 'Clínica Vida Saudável', 'completed', 'Paciente relatou boa adesão ao plano. Ajuste leve nas proteínas do jantar.'),
      (v_ana, v_link_id, 'Consulta de retorno — ajuste de cardápio', NOW() + INTERVAL '9 days' + INTERVAL '10 hours', 50, 'Clínica Vida Saudável', 'scheduled', 'Trazer registro alimentar das últimas duas semanas.'),
      (v_ana, v_link_id, 'Retorno rápido — dúvidas sobre suplementação', NOW() + INTERVAL '9 days' + INTERVAL '14 hours', 30, 'Atendimento Online (Google Meet)', 'scheduled', NULL);

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_joao;
    INSERT INTO public.professional_appointments (professional_id, patient_link_id, title, appointment_date, duration_minutes, location_name, status, notes) VALUES
      (v_ana, v_link_id, 'Primeira consulta — anamnese nutricional', NOW() - INTERVAL '16 days' + INTERVAL '9 hours', 50, 'Clínica Vida Saudável', 'completed', 'Iniciou acompanhamento após lesão no joelho. Objetivo: reduzir inflamação e manter massa magra.'),
      (v_ana, v_link_id, 'Consulta de hoje — revisão da refeição pós-treino', date_trunc('day', NOW()) + INTERVAL '16 hours', 50, 'Atendimento Online (Google Meet)', 'scheduled', 'Paciente pediu para revisar a ceia nos dias de treino noturno.');

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_fernanda;
    INSERT INTO public.professional_appointments (professional_id, patient_link_id, title, appointment_date, duration_minutes, location_name, status, notes) VALUES
      (v_ana, v_link_id, 'Consulta de hoje — chequeo de ferritina e energia', date_trunc('day', NOW()) + INTERVAL '11 hours', 50, 'Clínica Vida Saudável', 'scheduled', 'Revisar exames de sangue trazidos pela paciente.');

    -- Cancelada no passado (histórico)
    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_joao;
    INSERT INTO public.professional_appointments (professional_id, patient_link_id, title, appointment_date, duration_minutes, location_name, status, notes) VALUES
      (v_ana, v_link_id, 'Consulta cancelada pelo paciente', NOW() - INTERVAL '2 days' + INTERVAL '9 hours', 50, 'Clínica Vida Saudável', 'cancelled', 'Reagendar conforme disponibilidade.');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.professional_appointments WHERE professional_id = v_carlos) THEN
    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_fernanda;
    INSERT INTO public.professional_appointments (professional_id, patient_link_id, title, appointment_date, duration_minutes, location_name, status, notes) VALUES
      (v_carlos, v_link_id, 'Avaliação física inicial', NOW() - INTERVAL '12 days' + INTERVAL '7 hours', 60, 'Studio Movimento Bem', 'completed', 'Medidas antropométricas e testes de força. Boa mobilidade geral.'),
      (v_carlos, v_link_id, 'Treino de hoje — força inferior', date_trunc('day', NOW()) + INTERVAL '18 hours', 60, 'Studio Movimento Bem', 'scheduled', 'Foco em agachamento e cadeira extensora, progressão de carga moderada.'),
      (v_carlos, v_link_id, 'Reavaliação física (dobras e força)', NOW() + INTERVAL '11 days' + INTERVAL '7 hours', 60, 'Studio Movimento Bem', 'scheduled', 'Comparar com as medidas da avaliação inicial.');

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_pedro;
    INSERT INTO public.professional_appointments (professional_id, patient_link_id, title, appointment_date, duration_minutes, location_name, status, notes) VALUES
      (v_carlos, v_link_id, 'Treino de hoje — natação técnica', date_trunc('day', NOW()) + INTERVAL '6 hours', 60, 'Parque do Flamengo (treino ao ar livre)', 'scheduled', 'Drills de braçada e virada.'),
      (v_carlos, v_link_id, 'Sessão de mobilidade', NOW() + INTERVAL '4 days' + INTERVAL '6 hours', 50, 'Atendimento Online (Google Meet)', 'scheduled', NULL);

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_rafael;
    INSERT INTO public.professional_appointments (professional_id, patient_link_id, title, appointment_date, duration_minutes, location_name, status, notes) VALUES
      (v_carlos, v_link_id, 'Consulta de hoje — ajuste do período inicial', NOW() + INTERVAL '2 hours', 50, 'Studio Movimento Bem', 'scheduled', 'Revisar cargas do treino A.');
  END IF;

  ----------------------------------------------------------------
  -- (4c) Notas de sessão (2–3 por paciente)
  ----------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.professional_notes WHERE professional_id = v_ana) THEN
    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_maria;
    INSERT INTO public.professional_notes (professional_id, patient_link_id, title, content, note_type, location_name) VALUES
      (v_ana, v_link_id, 'Sessão 1 — anamnese alimentar',
       'Maria relatou padrão alimentar irregular, com poucas refeições ao longo do dia e consumo elevado de ultraprocessados à noite. Não relata doenças crônicas. Exames laboratoriais dentro da normalidade. Objetivo compartilhado: reorganizar a rotina de refeições e aumentar a ingestão de fibras. Primeiro passo acordado: incluir café da manhã estruturado e registrar as refeições no app.',
       'session', 'Clínica Vida Saudável'),
      (v_ana, v_link_id, 'Sessão 2 — revisão do plano alimentar',
       'Boa adesão ao café da manhã. Paciente relatou dificuldade em preparar marmitas nos dias úteis. Ajustamos o plano para simplificar o almoço e incluímos receitas práticas de 15 minutos. Sensação de fome entre refeições reduziu. Seguimos com meta de 2,5 L de água por dia.',
       'session', 'Clínica Vida Saudável'),
      (v_ana, v_link_id, 'Sessão 3 — evolução e metas',
       'Peso estável, com melhora perceptível na disposição. Refeições fora de casa ainda são o ponto de atenção. Estratégia combinada: montar lista de opções de restaurantes próximos ao trabalho. Paciente motivada e comprometida com o processo.',
       'session', 'Clínica Vida Saudável');

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_joao;
    INSERT INTO public.professional_notes (professional_id, patient_link_id, title, content, note_type, location_name) VALUES
      (v_ana, v_link_id, 'Sessão 1 — pós-lesão no joelho',
       'João retornou da avaliação com o fisioterapeuta reduzindo carga de impacto. Prioridade nutricional: manter proteína em 1,6 g/kg e moderar calorias durante o período de menor atividade. Orientado uso de fonte de ômega-3 e revisão do jantar nos dias sem treino.',
       'session', 'Clínica Vida Saudável'),
      (v_ana, v_link_id, 'Sessão 2 — retorno ao treino',
       'Paciente liberado para treino de força moderado. Ajustamos o plano para incluir lanche pré-treino com carboidrato de rápida digestão. Reforçada a importância do sono para recuperação. Sem relato de dor ou inchaço no joelho.',
       'session', 'Atendimento Online (Google Meet)');

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_ana AND patient_id = v_fernanda;
    INSERT INTO public.professional_notes (professional_id, patient_link_id, title, content, note_type, location_name) VALUES
      (v_ana, v_link_id, 'Sessão 1 — queixa de cansaço',
       'Fernanda relatou cansaço frequente à tarde. Investigado padrão de sono e de alimentação: pulava o almoço em dias de trabalho. Trabalhamos pausa estruturada para refeição e incluímos fontes de ferro. Solicitados exames de hemograma e ferritina.',
       'session', 'Clínica Vida Saudável'),
      (v_ana, v_link_id, 'Sessão 2 — resultado dos exames',
       'Ferritina no limite inferior. Ajuste alimentar com foco em ferro heme e vitamina C nas refeições principais. Paciente também iniciou acompanhamento com educador físico para rotina de exercícios — trabalho multidisciplinar em andamento.',
       'session', 'Clínica Vida Saudável');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.professional_notes WHERE professional_id = v_carlos) THEN
    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_fernanda;
    INSERT INTO public.professional_notes (professional_id, patient_link_id, title, content, note_type, location_name) VALUES
      (v_carlos, v_link_id, 'Sessão 1 — avaliação física',
       'Avaliação inicial concluída: boa mobilidade de quadril e tornozelo, força de preensão mediana para a idade. Iniciamos periodização leve, 3x por semana. Fernanda também acompanha com a nutricionista Dra. Ana — alinhar condutas na próxima semana.',
       'session', 'Studio Movimento Bem'),
      (v_carlos, v_link_id, 'Sessão 2 — progressão de carga',
       'Paciente progrediu no agachamento e na remada. Sem dores. Introduzido treino B com foco em posterior de coxa. Reforçada hidratação antes e depois das sessões.',
       'session', 'Studio Movimento Bem');

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_pedro;
    INSERT INTO public.professional_notes (professional_id, patient_link_id, title, content, note_type, location_name) VALUES
      (v_carlos, v_link_id, 'Sessão 1 — técnica de nado',
       'Pedro apresenta boa resistência aeróbica, mas perde eficiência na virada. Trabalhamos drills de rolamento e timing da pernada. Fora da água, complemento de força de core 2x por semana.',
       'session', 'Parque do Flamengo (treino ao ar livre)'),
      (v_carlos, v_link_id, 'Sessão 2 — complemento de força em solo',
       'Sessão de força focada em core e estabilidade de ombro, importante para o nado. Cargas leves, execução priorizada. Próximo objetivo: aumentar volume de treino sem comprometer as provas de fim de semana.',
       'session', 'Studio Movimento Bem');

    SELECT id INTO v_link_id FROM public.professional_patients WHERE professional_id = v_carlos AND patient_id = v_rafael;
    INSERT INTO public.professional_notes (professional_id, patient_link_id, title, content, note_type, location_name) VALUES
      (v_carlos, v_link_id, 'Sessão 1 — retomada de treino',
       'Rafael retorna após 5 anos sem treinar. Avaliação inicial simples: peso e medidas básicas. Priorizamos adaptação articular nas primeiras 4 semanas, cargas leves e volume moderado. Sem histórico de lesão relevante.',
       'session', 'Studio Movimento Bem'),
      (v_carlos, v_link_id, 'Sessão 2 — ajuste do treino A',
       'Boa execução nos exercícios básicos. Ajuste de carga no supino e inclusão de remada baixa. Paciente relatou sono melhor nos dias de treino. Mantemos frequência de 3x por semana.',
       'session', 'Studio Movimento Bem');
  END IF;
END $seed$;
