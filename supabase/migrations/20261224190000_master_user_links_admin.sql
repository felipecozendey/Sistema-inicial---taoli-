-- Migration: master_user_links_admin
-- Abas "Vínculo" e "Vínculos Pro" no modal de detalhes do usuário do Master.
-- Cria RPCs SECURITY DEFINER com checagem de is_master() para gerenciar
-- public.professional_patients (a RLS da tabela só deixa profissional/paciente
-- manipularem o vínculo) e destrava o Painel Profissionais do Master
-- (as RPCs de 20260912120000_professional_admin_v1.sql nunca foram aplicadas,
-- pois referenciam tabelas inexistentes — aqui são recriadas contra o schema real).

-- ============================================================================
-- 1. master_list_links_for_user(user_id) — todos os vínculos do usuário,
--    tanto como paciente (patient_id) quanto como profissional (professional_id).
-- ============================================================================
CREATE OR REPLACE FUNCTION public.master_list_links_for_user(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  professional_id uuid,
  patient_id uuid,
  other_id uuid,
  other_name text,
  other_email text,
  role text,
  status text,
  is_multidisciplinary boolean,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem listar vínculos.';
  END IF;

  -- Papel "patient": a outra ponta é sempre um profissional real (usuário).
  RETURN QUERY
  SELECT
    pp.id,
    pp.professional_id,
    pp.patient_id,
    pp.professional_id AS other_id,
    COALESCE(prof.display_name, prof.name, split_part(prof.email, '@', 1), 'Profissional') AS other_name,
    COALESCE(prof.email, '') AS other_email,
    'patient'::text AS role,
    pp.status,
    pp.is_multidisciplinary,
    pp.created_at,
    pp.updated_at
  FROM public.professional_patients pp
  LEFT JOIN public.profiles prof ON prof.id = pp.professional_id
  WHERE pp.patient_id = p_user_id

  UNION ALL

  -- Papel "professional": paciente pode ser offline (patient_id NULL +
  -- offline_patient_synthetic_email na própria linha do vínculo) — nunca
  -- expor o e-mail sintético.
  SELECT
    pp.id,
    pp.professional_id,
    pp.patient_id,
    pp.patient_id AS other_id,
    CASE
      WHEN pp.patient_id IS NULL OR pp.offline_patient_synthetic_email IS NOT NULL
        THEN COALESCE(pp.patient_name, 'Paciente offline')
      ELSE COALESCE(pat.display_name, pat.name, pp.patient_name, split_part(pat.email, '@', 1), 'Paciente')
    END AS other_name,
    CASE
      WHEN pp.patient_id IS NULL OR pp.offline_patient_synthetic_email IS NOT NULL
        THEN 'offline'
      ELSE COALESCE(pat.email, '')
    END AS other_email,
    'professional'::text AS role,
    pp.status,
    pp.is_multidisciplinary,
    pp.created_at,
    pp.updated_at
  FROM public.professional_patients pp
  LEFT JOIN public.profiles pat ON pat.id = pp.patient_id
  WHERE pp.professional_id = p_user_id

  ORDER BY created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.master_list_links_for_user(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.master_list_links_for_user(uuid) TO authenticated;

-- ============================================================================
-- 2. master_create_professional_link(professional_id, patient_id)
--    Cria vínculo com status='active' e dados do paciente preenchidos do perfil.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.master_create_professional_link(
  p_professional_id uuid,
  p_patient_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_patient RECORD;
  v_prof RECORD;
  v_link_id uuid;
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem criar vínculos.';
  END IF;

  IF p_professional_id = p_patient_id THEN
    RAISE EXCEPTION 'Usuário não pode ser vinculado a si mesmo.';
  END IF;

  SELECT * INTO v_prof FROM public.profiles WHERE id = p_professional_id;
  IF v_prof.id IS NULL THEN
    RAISE EXCEPTION 'Profissional não encontrado.';
  END IF;

  SELECT * INTO v_patient FROM public.profiles WHERE id = p_patient_id;
  IF v_patient.id IS NULL THEN
    RAISE EXCEPTION 'Paciente não encontrado: só é possível vincular usuários reais.';
  END IF;

  INSERT INTO public.professional_patients (
    professional_id,
    patient_id,
    patient_name,
    patient_email,
    patient_phone,
    patient_birth_date,
    status
  ) VALUES (
    p_professional_id,
    p_patient_id,
    COALESCE(v_patient.display_name, v_patient.name, split_part(v_patient.email, '@', 1), 'Paciente'),
    v_patient.email,
    NULL,
    NULL,
    'active'
  )
  ON CONFLICT (professional_id, patient_id) DO NOTHING
  RETURNING id INTO v_link_id;

  IF v_link_id IS NULL THEN
    RAISE EXCEPTION 'Já existe um vínculo entre este profissional e este paciente.';
  END IF;

  RETURN v_link_id;
END;
$$;

REVOKE ALL ON FUNCTION public.master_create_professional_link(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.master_create_professional_link(uuid, uuid) TO authenticated;

-- ============================================================================
-- 3. master_manage_professional_link(link_id, action)
--    actions: 'end' (→inactive), 'delete', 'approve' (pending→active),
--    'reject' (apaga vínculo pending).
-- ============================================================================
CREATE OR REPLACE FUNCTION public.master_manage_professional_link(p_link_id uuid, p_action text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_link public.professional_patients%ROWTYPE;
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem gerenciar vínculos.';
  END IF;

  IF p_action NOT IN ('end', 'delete', 'approve', 'reject') THEN
    RAISE EXCEPTION 'Ação inválida. Use "end", "delete", "approve" ou "reject".';
  END IF;

  SELECT * INTO v_link
  FROM public.professional_patients
  WHERE id = p_link_id;

  IF v_link.id IS NULL THEN
    RAISE EXCEPTION 'Vínculo não encontrado.';
  END IF;

  IF p_action = 'end' THEN
    UPDATE public.professional_patients
    SET status = 'inactive', updated_at = NOW()
    WHERE id = p_link_id;

  ELSIF p_action = 'approve' THEN
    IF v_link.status <> 'pending' THEN
      RAISE EXCEPTION 'Só é possível aprovar vínculos pendentes.';
    END IF;
    UPDATE public.professional_patients
    SET status = 'active', updated_at = NOW()
    WHERE id = p_link_id;

  ELSIF p_action = 'reject' THEN
    IF v_link.status <> 'pending' THEN
      RAISE EXCEPTION 'Só é possível rejeitar vínculos pendentes.';
    END IF;
    DELETE FROM public.professional_patients WHERE id = p_link_id;

  ELSIF p_action = 'delete' THEN
    DELETE FROM public.professional_patients WHERE id = p_link_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.master_manage_professional_link(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.master_manage_professional_link(uuid, text) TO authenticated;

-- ============================================================================
-- 4. (Destrave) master_list_professional_profiles() — recriada contra o schema
--    real (profiles + professional_patients + appointments + notes), pois a
--    versão original depende de professional_profiles/admin_audit_logs que não
--    existem. Mantém o contrato de colunas usado por MasterProfessionalTab.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.master_list_professional_profiles()
RETURNS TABLE (
  user_id uuid,
  display_name text,
  email text,
  is_professional boolean,
  role text,
  profession text,
  register_code text,
  specialty text,
  phone text,
  bio text,
  clinic_name text,
  created_at timestamptz,
  updated_at timestamptz,
  active_patients_count bigint,
  total_patients_count bigint,
  scheduled_appointments_count bigint,
  done_appointments_count bigint,
  notes_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem visualizar o catálogo de profissionais.';
  END IF;

  RETURN QUERY
  SELECT
    p.id AS user_id,
    COALESCE(p.display_name, p.name, split_part(p.email, '@', 1), 'Profissional') AS display_name,
    p.email,
    p.is_professional,
    p.role,
    'Não configurado'::text AS profession,
    NULL::text AS register_code,
    NULL::text AS specialty,
    NULL::text AS phone,
    p.bio,
    NULL::text AS clinic_name,
    p.created_at,
    p.updated_at,
    COALESCE(pat_counts.active_cnt, 0)::bigint AS active_patients_count,
    COALESCE(pat_counts.total_cnt, 0)::bigint AS total_patients_count,
    COALESCE(appt_counts.scheduled_cnt, 0)::bigint AS scheduled_appointments_count,
    COALESCE(appt_counts.done_cnt, 0)::bigint AS done_appointments_count,
    COALESCE(note_counts.notes_cnt, 0)::bigint AS notes_count
  FROM public.profiles p
  LEFT JOIN (
    SELECT
      professional_id,
      COUNT(*) FILTER (WHERE status = 'active') AS active_cnt,
      COUNT(*) AS total_cnt
    FROM public.professional_patients
    GROUP BY professional_id
  ) pat_counts ON pat_counts.professional_id = p.id
  LEFT JOIN (
    SELECT
      professional_id,
      COUNT(*) FILTER (WHERE status = 'scheduled') AS scheduled_cnt,
      COUNT(*) FILTER (WHERE status = 'completed') AS done_cnt
    FROM public.professional_appointments
    GROUP BY professional_id
  ) appt_counts ON appt_counts.professional_id = p.id
  LEFT JOIN (
    SELECT
      professional_id,
      COUNT(*) AS notes_cnt
    FROM public.professional_notes
    GROUP BY professional_id
  ) note_counts ON note_counts.professional_id = p.id
  WHERE p.is_professional = true
  ORDER BY p.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.master_list_professional_profiles() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.master_list_professional_profiles() TO authenticated;

-- ============================================================================
-- 5. (Destrave) master_list_professional_links() — contrato consumido por
--    MasterProfessionalTab (requested_by/responded_at retornam NULL pois as
--    colunas não existem em professional_patients).
-- ============================================================================
CREATE OR REPLACE FUNCTION public.master_list_professional_links()
RETURNS TABLE (
  id uuid,
  professional_id uuid,
  professional_name text,
  professional_profession text,
  professional_register text,
  patient_id uuid,
  patient_name text,
  patient_email text,
  status text,
  requested_by uuid,
  created_at timestamptz,
  responded_at timestamptz,
  is_multidisciplinary boolean,
  granted_pages text[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem listar vínculos profissionais.';
  END IF;

  RETURN QUERY
  SELECT
    pp.id,
    pp.professional_id,
    COALESCE(prof.display_name, prof.name, split_part(prof.email, '@', 1), 'Profissional') AS professional_name,
    'Profissional da Saúde'::text AS professional_profession,
    NULL::text AS professional_register,
    pp.patient_id,
    CASE
      WHEN pp.patient_id IS NULL OR pp.offline_patient_synthetic_email IS NOT NULL
        THEN COALESCE(pp.patient_name, 'Paciente offline')
      ELSE COALESCE(pat.display_name, pat.name, pp.patient_name, split_part(pat.email, '@', 1), 'Paciente')
    END AS patient_name,
    CASE
      WHEN pp.patient_id IS NULL OR pp.offline_patient_synthetic_email IS NOT NULL
        THEN 'paciente offline'
      ELSE COALESCE(pp.patient_email, pat.email, '')
    END AS patient_email,
    pp.status,
    NULL::uuid AS requested_by,
    pp.created_at,
    pp.updated_at AS responded_at,
    pp.is_multidisciplinary,
    NULL::text[] AS granted_pages
  FROM public.professional_patients pp
  LEFT JOIN public.profiles prof ON prof.id = pp.professional_id
  LEFT JOIN public.profiles pat ON pat.id = pp.patient_id
  ORDER BY pp.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.master_list_professional_links() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.master_list_professional_links() TO authenticated;

-- ============================================================================
-- 6. (Destrave) set_user_professional(target, is_prof) — usada pelo toggle de
--    perfil Pro do modal (useMasterStore.setProfessional) e pelo Painel
--    Profissionais; não existia no banco reconstruído.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_user_professional(p_target uuid, p_is_prof boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem alterar o perfil profissional.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_target) THEN
    RAISE EXCEPTION 'Usuário alvo não encontrado.';
  END IF;

  UPDATE public.profiles
  SET is_professional = p_is_prof, updated_at = NOW()
  WHERE id = p_target;

  -- Revogar perfil Pro encerra vínculos ativos/pendentes do consultório.
  IF p_is_prof = false THEN
    UPDATE public.professional_patients
    SET status = 'inactive', updated_at = NOW()
    WHERE professional_id = p_target AND status IN ('active', 'pending');
  END IF;
  -- Ativar perfil Pro reativa vínculos inativos (histórico do consultório).
  IF p_is_prof = true THEN
    UPDATE public.professional_patients
    SET status = 'active', updated_at = NOW()
    WHERE professional_id = p_target AND status = 'inactive';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.set_user_professional(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_user_professional(uuid, boolean) TO authenticated;
