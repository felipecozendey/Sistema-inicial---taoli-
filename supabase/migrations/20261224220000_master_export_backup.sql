-- Migration: master_export_backup
-- RPC única de exportação de backup completo (recuperação de desastre).
-- SECURITY DEFINER (bypass controlado de RLS) — valida internamente que o
-- chamador é master (public.is_master()); não-master recebe erro de permissão.
-- Retorna um jsonb { meta, schema, dados } com TODAS as tabelas de domínio do
-- schema public. Segredos NUNCA saem: colunas *_encrypted e api_key são
-- sempre removidas; colunas de senha/segredo só existem na tabela `passwords`
-- (cofre em texto puro) e ela só é incluída quando p_include_passwords = true.
-- Idempotente: CREATE OR REPLACE.

CREATE OR REPLACE FUNCTION public.master_export_backup(
  p_include_passwords boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_tables text[];
  v_dropped_tables text[];
  t text;
  v_collist text;
  v_rows jsonb;
  v_count bigint;
  v_dados jsonb := '{}'::jsonb;
  v_schema jsonb := '[]'::jsonb;
  v_counts jsonb := '{}'::jsonb;
  v_meta jsonb;
  v_uid uuid;
  v_email text;
BEGIN
  -- (3) Checagem de role: apenas master exporta.
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem gerar backup.';
  END IF;

  -- Tabelas de domínio = todas as BASE TABLE do schema public, exceto
  -- tabelas de infraestrutura de migração.
  SELECT coalesce(array_agg(table_name ORDER BY table_name), ARRAY[]::text[])
    INTO v_tables
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE'
    AND table_name NOT IN ('schema_migrations', 'supabase_migrations', '_migrations');

  -- Cofre de senhas (texto puro): só entra se o master pediu explicitamente.
  IF NOT COALESCE(p_include_passwords, false) THEN
    v_dropped_tables := array_remove(v_tables, 'passwords');
    v_tables := v_dropped_tables;
  END IF;

  FOREACH t IN ARRAY v_tables LOOP
    -- Colunas permitidas: sempre excluir *_encrypted e api_key*; em tabelas
    -- que não o cofre, excluir também qualquer coluna de senha/segredo.
    SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position)
      INTO v_collist
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = t
      AND column_name !~* 'encrypted'
      AND column_name !~* 'api_key'
      AND (
        t = 'passwords'
        OR (column_name !~* 'secret' AND column_name !~* 'password')
      );

    IF v_collist IS NULL OR v_collist = '' THEN
      CONTINUE;
    END IF;

    -- Linhas da tabela (com as colunas filtradas), preservando UUIDs e tipos.
    EXECUTE format(
      'SELECT coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) FROM (SELECT %s FROM public.%I) x',
      v_collist, t
    ) INTO v_rows;

    EXECUTE format('SELECT count(*) FROM public.%I', t) INTO v_count;

    v_dados := jsonb_set(v_dados, ARRAY[t], v_rows, true);
    v_counts := jsonb_set(v_counts, ARRAY[t], to_jsonb(v_count), true);
    v_schema := v_schema || to_jsonb(jsonb_build_object(
      'tabela', t,
      'colunas', (
        SELECT coalesce(jsonb_agg(column_name ORDER BY ordinal_position), '[]'::jsonb)
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = t
          AND column_name !~* 'encrypted'
          AND column_name !~* 'api_key'
          AND (
            t = 'passwords'
            OR (column_name !~* 'secret' AND column_name !~* 'password')
          )
      )
    ));
  END LOOP;

  v_uid := auth.uid();
  SELECT email INTO v_email FROM public.profiles WHERE id = v_uid;

  v_meta := jsonb_build_object(
    'app', 'Taoli',
    'gerado_em', to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'gerado_por_uid', v_uid,
    'gerado_por', v_email,
    'include_passwords', COALESCE(p_include_passwords, false),
    'counts', v_counts
  );

  RETURN jsonb_build_object(
    'meta', v_meta,
    'schema', v_schema,
    'dados', v_dados
  );
END;
$$;

REVOKE ALL ON FUNCTION public.master_export_backup(boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.master_export_backup(boolean) FROM anon;
GRANT EXECUTE ON FUNCTION public.master_export_backup(boolean) TO authenticated;
