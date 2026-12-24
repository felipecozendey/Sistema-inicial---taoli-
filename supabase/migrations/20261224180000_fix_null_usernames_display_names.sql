-- Correção definitiva de perfis com username/display_name nulos (causa raiz dos
-- crashes "Cannot read properties of null (reading 'charAt')" no Social).
-- 1) Backfill de username e display_name existentes.
-- 2) Trigger BEFORE INSERT/UPDATE que garante os campos nunca nulos/vazios.

-- ---------- Funções auxiliares ----------

-- Normaliza um username a partir de um texto-base: minúsculas, mantém [a-z0-9._],
-- mínimo de 3 chars (mesma regra do app em checkUsernameAvailable).
CREATE OR REPLACE FUNCTION public.fn_sanitize_username_base(raw text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  base text;
BEGIN
  base := lower(coalesce(raw, ''));
  base := regexp_replace(base, '[^a-z0-9._]+', '', 'g');
  IF base IS NULL OR length(base) < 3 THEN
    base := 'usuario';
  END IF;
  IF length(base) > 24 THEN
    base := substring(base from 1 for 24);
  END IF;
  RETURN base;
END;
$$;

-- Gera um username único a partir de um texto-base (e-mail ou nome),
-- com sufixo numérico em caso de colisão no índice único.
CREATE OR REPLACE FUNCTION public.fn_generate_unique_username(raw text, exclude_id uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  base text;
  candidate text;
  counter integer := 0;
BEGIN
  base := public.fn_sanitize_username_base(raw);

  -- caso 1: próprio usuário já é o dono do username-base (mantém)
  IF EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.username = base AND (exclude_id IS NULL OR p.id = exclude_id)
  ) THEN
    RETURN base;
  END IF;

  candidate := base;
  WHILE EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.username = candidate AND (exclude_id IS NULL OR p.id <> exclude_id)
  ) LOOP
    counter := counter + 1;
    candidate := base || counter::text;
    EXIT WHEN counter >= 9999;
  END LOOP;

  RETURN candidate;
END;
$$;

-- Deriva o display_name: name existente > username > fallback.
CREATE OR REPLACE FUNCTION public.fn_derive_display_name(p_name text, p_username text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  dn text;
BEGIN
  dn := nullif(btrim(coalesce(p_name, '')), '');
  IF dn IS NULL THEN
    dn := nullif(btrim(coalesce(p_username, '')), '');
  END IF;
  IF dn IS NULL THEN
    dn := 'usuário';
  END IF;
  RETURN dn;
END;
$$;

-- ---------- Trigger de garantia (BEFORE INSERT/UPDATE) ----------
CREATE OR REPLACE FUNCTION public.fn_ensure_profile_identity()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  raw_source text;
BEGIN
  -- username
  IF NEW.username IS NULL OR btrim(NEW.username) = '' THEN
    raw_source := coalesce(NEW.email, NEW.name, split_part(NEW.id::text, '-', 1));
    NEW.username := public.fn_generate_unique_username(raw_source, NEW.id);
  END IF;

  -- display_name
  IF NEW.display_name IS NULL OR btrim(NEW.display_name) = '' THEN
    NEW.display_name := public.fn_derive_display_name(NEW.name, NEW.username);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ensure_profile_identity ON public.profiles;
CREATE TRIGGER trg_ensure_profile_identity
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.fn_ensure_profile_identity();

-- ---------- Backfill ----------
-- Gera username único a partir do e-mail (prefixo antes do @) e display_name
-- a partir do name existente ou do username gerado. Direto nas funções,
-- sem depender do trigger.
UPDATE public.profiles p
SET username = public.fn_generate_unique_username(
      split_part(coalesce(p.email, p.name, split_part(p.id::text, '-', 1)), '@', 1),
      p.id
    ),
    display_name = coalesce(
      nullif(btrim(coalesce(p.display_name, '')), ''),
      public.fn_derive_display_name(p.name, null)
    )
WHERE p.username IS NULL OR btrim(p.username) = ''
   OR p.display_name IS NULL OR btrim(p.display_name) = '';

-- display_name que ainda ficou vazio: usa o username agora existente.
UPDATE public.profiles p
SET display_name = public.fn_derive_display_name(p.name, p.username)
WHERE p.display_name IS NULL OR btrim(p.display_name) = '';

-- ---------- Verificação interna (deve ser 0) ----------
DO $$
DECLARE
  bad_count integer;
BEGIN
  SELECT count(*) INTO bad_count
  FROM public.profiles
  WHERE username IS NULL OR btrim(username) = ''
     OR display_name IS NULL OR btrim(display_name) = '';
  IF bad_count > 0 THEN
    RAISE EXCEPTION 'Backfill de profiles falhou: % perfis com username/display_name vazio', bad_count;
  END IF;
END;
$$;
