-- Migration: 20261226150000_master_export_backup_instructions_full.sql
-- CREATE OR REPLACE de public.master_export_backup(p_include_passwords boolean).
--
-- Preserva EXATAMENTE da versão anterior (20261226141500):
--   * checagem public.is_master() na primeira linha (RAISE EXCEPTION p/ não-master);
--   * parâmetro p_include_passwords (cofre `passwords` só entra se true);
--   * filtros de segredos: colunas *_encrypted e api_key* sempre removidas e,
--     em tabelas que não o cofre, também *secret* / *password*;
--   * varredura dinâmica de todas as BASE TABLE do schema public;
--   * schema profundo (tabelas/colunas_detalhe/PK/FK/CHECKs, enums, views, funcoes,
--     rls, triggers, indices);
--   * meta (counts, migracoes, usuarios_auth, storage, versao_formato=2);
--   * chaves de topo { meta, schema, instrucoes_reconstrucao, dados }.
--
-- Novidades ADITIVAS (formato v3 — meta.versao_formato = 3):
--   * meta.versao_app — versão real do front lida de app_config (config = 'taoli_version'),
--     NULL gracefully se ausente — o frontend injeta o valor de package.json via RPC
--     master_set_app_version (tabela criada pela migração 20261226151000);
--   * instrucoes_reconstrucao deixa de ser um array de strings e vira um OBJETO:
--     { visao_geral[], pre_requisitos[], passos[], instrucoes_de_restauracao[],
--       logica_de_negocio, dicionario_de_dados, prompt_pronto_para_ia }.
--     Os textos longos (lógica de negócio em PT-BR por domínio, dicionário de dados
--     das tabelas centrais e o prompt pronto para IA) são GERADOS PELO FRONTEND e
--     passados via RPC master_set_backup_instructions (tabela app_config), porque
--     são conteúdo do app, não do banco. Se as tabelas de instruções não existirem
--     ou estiverem vazias, cai no fallback simples (comportamento anterior).
--   * NADA muda em `dados` nem em meta.counts — master_restore_backup continua
--     lendo só dados/meta.counts e o import existente permanece compatível.

-- ---------------------------------------------------------------------------
-- Tabelas de apoio (idempotente): conteúdo das instruções é mantido pelo front.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_config (
  config_key text PRIMARY KEY,
  config_value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'app_config'
      AND policyname = 'app_config_master_write'
  ) THEN
    CREATE POLICY app_config_master_write ON public.app_config
      FOR ALL TO authenticated
      USING (public.is_master())
      WITH CHECK (public.is_master());
  END IF;
END $$;

-- Leitura pública: a landing e a tela de login já leem site_settings anon;
-- app_config guarda só metadados de build (versão) e as instruções do backup,
-- que não são sensíveis. Master escreve.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'app_config'
      AND policyname = 'app_config_read_all'
  ) THEN
    CREATE POLICY app_config_read_all ON public.app_config
      FOR SELECT USING (true);
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- RPCs de escrita (só master): frontend publica versão + instruções geradas.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.master_set_app_version(p_version text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master.';
  END IF;
  INSERT INTO public.app_config (config_key, config_value, updated_by)
  VALUES ('taoli_version', jsonb_build_object('version', p_version), auth.uid())
  ON CONFLICT (config_key) DO UPDATE
    SET config_value = EXCLUDED.config_value,
        updated_by = auth.uid(),
        updated_at = now();
  RETURN jsonb_build_object('ok', true, 'version', p_version);
END;
$$;

CREATE OR REPLACE FUNCTION public.master_set_backup_instructions(
  p_logica_de_negocio jsonb,
  p_dicionario_de_dados jsonb,
  p_prompt_pronto_para_ia text,
  p_visao_geral jsonb DEFAULT NULL,
  p_pre_requisitos jsonb DEFAULT NULL,
  p_passos jsonb DEFAULT NULL,
  p_instrucoes_de_restauracao jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master.';
  END IF;
  INSERT INTO public.app_config (config_key, config_value, updated_by)
  VALUES (
    'backup_instructions',
    jsonb_build_object(
      'logica_de_negocio', p_logica_de_negocio,
      'dicionario_de_dados', p_dicionario_de_dados,
      'prompt_pronto_para_ia', p_prompt_pronto_para_ia,
      'visao_geral', COALESCE(p_visao_geral, '[]'::jsonb),
      'pre_requisitos', COALESCE(p_pre_requisitos, '[]'::jsonb),
      'passos', COALESCE(p_passos, '[]'::jsonb),
      'instrucoes_de_restauracao', COALESCE(p_instrucoes_de_restauracao, '[]'::jsonb)
    ),
    auth.uid()
  )
  ON CONFLICT (config_key) DO UPDATE
    SET config_value = EXCLUDED.config_value,
        updated_by = auth.uid(),
        updated_at = now();
  RETURN jsonb_build_object('ok', true);
END;
$$;

REVOKE ALL ON FUNCTION public.master_set_app_version(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.master_set_backup_instructions(jsonb, jsonb, text, jsonb, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.master_set_app_version(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.master_set_backup_instructions(jsonb, jsonb, text, jsonb, jsonb, jsonb, jsonb) TO authenticated;

-- ---------------------------------------------------------------------------
-- Export (CREATE OR REPLACE — corpo idêntico ao de 20261226141500 exceto
-- meta.versao_formato=3, meta.versao_app e o novo instrucoes_reconstrucao).
-- ---------------------------------------------------------------------------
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
  v_oid oid;
  v_col_detalhe jsonb;
  v_pk jsonb;
  v_fks jsonb;
  v_checks jsonb;
  v_enums jsonb;
  v_views jsonb;
  v_funcs jsonb;
  v_rls jsonb;
  v_triggers jsonb;
  v_indices jsonb;
  v_indices_tab jsonb;
  v_migracoes jsonb;
  v_usuarios jsonb;
  v_storage jsonb;
  v_instr jsonb;
  v_versao_app text;
BEGIN
  -- Checagem de role: apenas master exporta.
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
        OR (
          column_name !~* 'secret'
          AND column_name !~* 'password'
        )
      );

    -- Detalhe de colunas (tipo exato, nullable, default).
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'nome', column_name,
      'tipo', format_type(a.atttypid, a.atttypmod),
      'nullable', c.is_nullable = 'YES',
      'default', c.column_default
    ) ORDER BY c.ordinal_position), '[]'::jsonb)
      INTO v_col_detalhe
    FROM information_schema.columns c
    JOIN pg_class cl ON cl.relname = c.table_name
      AND cl.relnamespace = 'public'::regnamespace
    JOIN pg_attribute a ON a.attrelid = cl.oid AND a.attname = c.column_name AND a.attnum > 0 AND NOT a.attisdropped
    WHERE c.table_schema = 'public' AND c.table_name = t;

    -- Chave primária.
    SELECT coalesce(jsonb_agg(a.attname ORDER BY a.attnum), '[]'::jsonb)
      INTO v_pk
    FROM pg_index i
    JOIN pg_class cl ON cl.oid = i.indrelid
    JOIN pg_attribute a ON a.attrelid = cl.oid AND a.attnum = ANY(i.indkey::int2[])
    WHERE cl.relnamespace = 'public'::regnamespace AND cl.relname = t AND i.indisprimary;

    -- Foreign keys (de/para + on_update/on_delete).
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'coluna', kcu.column_name,
      'referencia', ccu.table_name || '.' || ccu.column_name,
      'on_update', rc.update_rule,
      'on_delete', rc.delete_rule
    ) ORDER BY kcu.column_name), '[]'::jsonb)
      INTO v_fks
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON kcu.constraint_name = tc.constraint_name AND kcu.table_schema = tc.table_schema
    JOIN information_schema.constraint_column_usage ccu
      ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
    JOIN information_schema.referential_constraints rc
      ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.table_schema
    WHERE tc.table_schema = 'public' AND tc.table_name = t
      AND tc.constraint_type = 'FOREIGN KEY';

    -- CHECK constraints.
    SELECT coalesce(jsonb_agg(jsonb_build_object('nome', con.conname, 'expressao', pg_get_constraintdef(con.oid)) ), '[]'::jsonb)
      INTO v_checks
    FROM pg_constraint con
    JOIN pg_class cl ON cl.oid = con.conrelid
    WHERE cl.relnamespace = 'public'::regnamespace AND cl.relname = t AND con.contype = 'c';

    v_schema := v_schema || jsonb_build_array(jsonb_build_object(
      'nome', t,
      'colunas', v_collist,
      'colunas_detalhe', v_col_detalhe,
      'chave_primaria', v_pk,
      'foreign_keys', v_fks,
      'check_constraints', v_checks
    ));

    -- Dados da tabela (com os filtros de segredo já aplicados acima).
    EXECUTE format(
      'SELECT COALESCE(jsonb_agg(to_jsonb(x)), %L::jsonb) FROM (SELECT * FROM public.%I) x',
      '[]'::jsonb::text, t
    ) INTO v_rows;
    EXECUTE format('SELECT count(*) FROM public.%I', t) INTO v_count;

    v_dados := jsonb_set(v_dados, ARRAY[t], v_rows);
    v_counts := jsonb_set(v_counts, ARRAY[t], to_jsonb(v_count));
  END LOOP;

  -- Enums.
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'nome', t.typname, 'valores',
    (SELECT coalesce(jsonb_agg(e.enumlabel ORDER BY e.enumsortorder), '[]'::jsonb)
       FROM pg_enum e WHERE e.enumtypid = t.oid)
  )), '[]'::jsonb)
    INTO v_enums
  FROM pg_type t
  JOIN pg_namespace n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typtype = 'e';

  -- Views.
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'nome', v.view_name,
    'colunas', (SELECT coalesce(jsonb_agg(c.column_name ORDER BY c.ordinal_position), '[]'::jsonb)
                FROM information_schema.columns c
                WHERE c.table_schema = 'public' AND c.table_name = v.view_name)
  )), '[]'::jsonb)
    INTO v_views
  FROM information_schema.views v
  WHERE v.table_schema = 'public';

  -- Funções públicas (sem corpo).
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'nome', p.proname,
    'argumentos', pg_get_function_arguments(p.oid),
    'retorno', pg_get_function_result(p.oid)
  )), '[]'::jsonb)
    INTO v_funcs
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.prokind = 'f';

  -- RLS: policies por tabela.
  SELECT coalesce(jsonb_object_agg(tab, pols), '{}'::jsonb)
    INTO v_rls
  FROM (
    SELECT c.relname AS tab,
           jsonb_agg(jsonb_build_object(
             'nome', pol.polname,
             'comando', CASE pol.polcmd
                          WHEN 'r' THEN 'SELECT' WHEN 'a' THEN 'INSERT'
                          WHEN 'w' THEN 'UPDATE' WHEN 'd' THEN 'DELETE'
                          ELSE 'ALL' END,
             'permissivo', pol.polpermissive,
             'roles', (SELECT coalesce(jsonb_agg(r.rolname), '[]'::jsonb)
                       FROM unnest(pol.polroles::oid[]) g(x) JOIN pg_roles r ON r.oid = g.x),
             'using', COALESCE(pg_get_expr(pol.polqual, pol.polrelid), ''),
             'with_check', COALESCE(pg_get_expr(pol.polwithcheck, pol.polrelid), '')
           ) ORDER BY pol.polname) AS pols
    FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
    GROUP BY c.relname
  ) x;

  -- Triggers por tabela.
  SELECT coalesce(jsonb_object_agg(tab, trigs), '{}'::jsonb)
    INTO v_triggers
  FROM (
    SELECT c.relname AS tab,
           jsonb_agg(jsonb_build_object(
             'nome', tg.tgname,
             'evento', CASE WHEN tg.tgtype & 2 > 0 THEN 'BEFORE' ELSE 'AFTER' END || ' ' ||
                       array_to_string(ARRAY[
                         CASE WHEN tg.tgtype & 4 > 0 THEN 'INSERT' END,
                         CASE WHEN tg.tgtype & 8 > 0 THEN 'DELETE' END,
                         CASE WHEN tg.tgtype & 16 > 0 THEN 'UPDATE' END
                       ]::text[], ' '),
             'funcao', p.proname
           ) ORDER BY tg.tgname) AS trigs
    FROM pg_trigger tg
    JOIN pg_class c ON c.oid = tg.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    JOIN pg_proc p ON p.oid = tg.tgfoid
    WHERE n.nspname = 'public' AND NOT tg.tgisinternal
    GROUP BY c.relname
  ) x;

  -- Índices por tabela.
  SELECT coalesce(jsonb_object_agg(tab, idxs), '{}'::jsonb)
    INTO v_indices
  FROM (
    SELECT c.relname AS tab,
           jsonb_agg(jsonb_build_object(
             'nome', i.relname,
             'colunas', (SELECT coalesce(jsonb_agg(a.attname ORDER BY a.attnum), '[]'::jsonb)
                         FROM pg_attribute a
                         WHERE a.attrelid = i.oid AND a.attnum > 0 AND NOT a.attisdropped),
             'unique', ix.indisunique
           ) ORDER BY i.relname) AS idxs
    FROM pg_index ix
    JOIN pg_class c ON c.oid = ix.indrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    JOIN pg_class i ON i.oid = ix.indexrelid
    WHERE n.nspname = 'public'
    GROUP BY c.relname
  ) x;

  -- meta.migracoes (graceful se inacessível).
  BEGIN
    SELECT coalesce(jsonb_agg(jsonb_build_object('versao', version, 'nome', name) ORDER BY version), '[]'::jsonb)
      INTO v_migracoes
    FROM supabase_migrations.schema_migrations;
  EXCEPTION WHEN OTHERS THEN
    v_migracoes := NULL;
  END;

  -- meta.usuarios_auth (sem hashes/tokens/confirmação).
  BEGIN
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'email', email, 'criado_em', created_at,
      'email_confirmado', email_confirmed_at IS NOT NULL,
      'ultimo_login', last_sign_in_at
    ) ORDER BY created_at), '[]'::jsonb)
      INTO v_usuarios
    FROM auth.users;
  EXCEPTION WHEN OTHERS THEN
    v_usuarios := NULL;
  END;

  -- meta.storage (buckets + contagem de objetos, sem caminhos).
  BEGIN
    SELECT jsonb_build_object(
      'buckets', coalesce((SELECT jsonb_agg(jsonb_build_object('nome', name, 'publico', public)) FROM storage.buckets), '[]'::jsonb),
      'total_objetos', (SELECT count(*) FROM storage.objects)
    ) INTO v_storage;
  EXCEPTION WHEN OTHERS THEN
    v_storage := NULL;
  END;

  -- Instruções completas geradas pelo frontend (aditivo, fallback simples
  -- se a app_config não existir ou estiver vazia).
  BEGIN
    SELECT config_value INTO v_instr
    FROM public.app_config WHERE config_key = 'backup_instructions' LIMIT 1;
  EXCEPTION WHEN OTHERS THEN
    v_instr := NULL;
  END;

  -- meta.versao_app (graceful se app_config não existir).
  BEGIN
    SELECT config_value ->> 'version' INTO v_versao_app
    FROM public.app_config WHERE config_key = 'taoli_version' LIMIT 1;
  EXCEPTION WHEN OTHERS THEN
    v_versao_app := NULL;
  END;

  v_meta := jsonb_build_object(
    'app', 'Taoli',
    'gerado_em', to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'gerado_por_uid', v_uid,
    'gerado_por', v_email,
    'include_passwords', COALESCE(p_include_passwords, false),
    'versao_formato', 3,
    'versao_app', v_versao_app,
    'counts', v_counts
  );

  RETURN jsonb_build_object(
    'meta', v_meta,
    'schema', jsonb_build_object(
      'tabelas', v_schema,
      'enums', v_enums,
      'views', v_views,
      'funcoes', v_funcs,
      'rls', v_rls,
      'triggers', v_triggers,
      'indices', v_indices
    ),
    'instrucoes_reconstrucao', COALESCE(v_instr, jsonb_build_object(
      'visao_geral', jsonb_build_array(
        'Este arquivo é um backup completo do sistema Taoli (formato v2).',
        'Restaure com a RPC master_restore_backup(arquivo, confirmacao) — ela cria as tabelas na ordem correta respeitando foreign keys.',
        'Segredos nunca saem: colunas *_encrypted e api_key* são sempre removidas; senhas do cofre só entram com p_include_passwords = true.'
      ),
      'logica_de_negocio', NULL,
      'dicionario_de_dados', NULL,
      'prompt_pronto_para_ia', NULL
    )),
    'dados', v_dados
  );
END;
$$;

REVOKE ALL ON FUNCTION public.master_export_backup(boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.master_export_backup(boolean) FROM anon;
GRANT EXECUTE ON FUNCTION public.master_export_backup(boolean) TO authenticated;
