-- Migration: master_user_links_admin_v2
-- Correção dos corpos das RPCs de vínculo do Master (v20261224190000 foi
-- aplicada com joins em profiles.offline_patient_synthetic_email, coluna que
-- NÃO existe em profiles — o e-mail sintético de paciente offline fica em
-- professional_patients.offline_patient_synthetic_email, por linha de vínculo,
-- e pacientes offline têm patient_id NULL). Esta versão recria as funções
-- contra o schema real; como o apply não reexecuta funções já aplicadas,
-- os CREATE OR REPLACE vêm em arquivo novo.

-- 1. master_list_links_for_user(uuid)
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

-- 2. master_list_professional_links() — mesmo ajuste de paciente offline.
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

-- 3. set_user_professional(uuid, boolean) — reativação de vínculos inativos
--    ao reativar o perfil Pro (a v1 aplicada não tem este bloco).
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
