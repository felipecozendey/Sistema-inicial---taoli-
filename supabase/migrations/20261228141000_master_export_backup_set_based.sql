-- Migration: 20261228141000_master_export_backup_set_based.sql
-- CREATE OR REPLACE de public.master_export_backup(p_include_passwords boolean).
--
-- CORREÇÃO DE PERFORMANCE (causa raiz do "Erro ao gerar backup"):
-- a role authenticator tem statement_timeout = 8s e lock_timeout = 8s (config
-- do Supabase, não alterável). A versão anterior executava ~6 varreduras de
-- catálogo por tabela (colunas, colunas_detalhe, PK, FKs, CHECKs, count) num
-- loop FOREACH ≈ 500 consultas numa única chamada — estourava os 8s com ~80
-- tabelas. Esta versão é SET-BASED:
--   * UMA consulta agregada ao catálogo (information_schema.columns +
--     pg_catalog) para TODAS as tabelas de uma vez, agrupada por tabela;
--   * counts de todas as tabelas em UMA query dinâmica (UNION ALL +
--     jsonb_object_agg), sem varredura de catálogo no loop;
--   * no loop restam apenas os EXECUTE de dados por tabela (um SELECT simples
--     cada — rápido);
--   * enums/views/funcoes/rls/triggers/indices já eram set-based e permanecem
--     com a MESMA forma de saída.
-- Blindagem extra: SET LOCAL statement_timeout/lock_timeout no início do
-- corpo (pattern do projeto para RPCs longas de backup).
--
-- CORREÇÕES DE INTEGRIDADE preservando a estrutura do JSON (mesmas seções e
-- nomes de campos; nada muda em `dados` além de aplicar o filtro já anunciado):
--   * meta.gerado_por_uid / meta.gerado_por agora são preenchidos
--     (auth.uid() + e-mail do perfil) — antes ficavam null;
--   * os DADOS voltam a usar a lista de colunas filtrada: na v3 o SELECT *
--     ignorava o filtro e vazava ai_provider_settings.api_key_encrypted;
--   * meta.migracoes / meta.usuarios_auth / meta.storage (computados mas não
--     embutidos na v3) entram na meta — aditivo; o import lê só dados/counts.
--   * versao_formato permanece 3 (o import não valida esse campo).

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
  v_struct jsonb := '{}'::jsonb;
  t text;
  v_collist text;
  v_rows jsonb;
  v_dados jsonb := '{}'::jsonb;
  v_schema jsonb := '[]'::jsonb;
  v_counts jsonb := '{}'::jsonb;
  v_meta jsonb;
  v_uid uuid;
  v_email text;
  v_enums jsonb;
  v_views jsonb;
  v_funcs jsonb;
  v_rls jsonb;
  v_triggers jsonb;
  v_indices jsonb;
  v_migracoes jsonb;
  v_usuarios jsonb;
  v_storage jsonb;
  v_instr jsonb;
  v_versao_app text;
  v_sql text;
BEGIN
  -- Blindagem de timeout: RPC longa (varre todas as tabelas). Pattern do
  -- projeto para RPCs de backup — a config da role authenticator não muda.
  SET LOCAL statement_timeout = 0;
  SET LOCAL lock_timeout = '8s';

  -- Checagem de role: apenas master exporta.
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem gerar backup.';
  END IF;

  -- Quem gerou (antes null — corrigido).
  v_uid := auth.uid();
  SELECT email INTO v_email FROM public.profiles WHERE id = v_uid;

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
    v_tables := array_remove(v_tables, 'passwords');
  END IF;

  -- ------------------------------------------------------------------
  -- (A) ESTRUTURA: UMA consulta set-based para TODAS as tabelas —
  --     colunas (lista filtrada), colunas_detalhe, PK, FKs e CHECKs,
  --     cada uma num CTE agregado, agrupado por tabela.
  -- ------------------------------------------------------------------
  WITH per_col AS (
    SELECT c.table_name AS tab,
           string_agg(quote_ident(c.column_name), ', ' ORDER BY c.ordinal_position) AS collist,
           coalesce(jsonb_agg(jsonb_build_object(
             'nome', c.column_name,
             'tipo', format_type(a.atttypid, a.atttypmod),
             'nullable', c.is_nullable = 'YES',
             'default', c.column_default
           ) ORDER BY c.ordinal_position), '[]'::jsonb) AS detalhe
    FROM information_schema.columns c
    JOIN pg_class cl ON cl.relnamespace = 'public'::regnamespace AND cl.relname = c.table_name
    JOIN pg_attribute a ON a.attrelid = cl.oid AND a.attname = c.column_name
                        AND a.attnum > 0 AND NOT a.attisdropped
    WHERE c.table_schema = 'public'
      AND c.column_name !~* 'encrypted'
      AND c.column_name !~* 'api_key'
      AND (c.table_name = 'passwords'
           OR (c.column_name !~* 'secret' AND c.column_name !~* 'password'))
    GROUP BY c.table_name
  ),
  per_pk AS (
    SELECT cl.relname AS tab,
           coalesce(jsonb_agg(a.attname ORDER BY kv.ord), '[]'::jsonb) AS pk
    FROM pg_index i
    JOIN pg_class cl ON cl.oid = i.indrelid
    CROSS JOIN LATERAL unnest(i.indkey) WITH ORDINALITY AS kv(attnum, ord)
    JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = kv.attnum
    WHERE cl.relnamespace = 'public'::regnamespace AND i.indisprimary
    GROUP BY cl.relname
  ),
  per_fk AS (
    SELECT tc.table_name AS tab,
           coalesce(jsonb_agg(jsonb_build_object(
             'coluna', kcu.column_name,
             'referencia', ccu.table_name || '.' || ccu.column_name,
             'on_update', rc.update_rule,
             'on_delete', rc.delete_rule
           ) ORDER BY kcu.column_name), '[]'::jsonb) AS fks
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON kcu.constraint_name = tc.constraint_name AND kcu.table_schema = tc.table_schema
    JOIN information_schema.constraint_column_usage ccu
      ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
    JOIN information_schema.referential_constraints rc
      ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.table_schema
    WHERE tc.table_schema = 'public' AND tc.constraint_type = 'FOREIGN KEY'
    GROUP BY tc.table_name
  ),
  per_check AS (
    SELECT cl.relname AS tab,
           coalesce(jsonb_agg(jsonb_build_object(
             'nome', con.conname,
             'expressao', pg_get_constraintdef(con.oid)
           ) ORDER BY con.conname), '[]'::jsonb) AS checks
    FROM pg_constraint con
    JOIN pg_class cl ON cl.oid = con.conrelid
    WHERE cl.relnamespace = 'public'::regnamespace AND con.contype = 'c'
    GROUP BY cl.relname
  )
  SELECT coalesce(jsonb_object_agg(
           tb.t,
           jsonb_build_object(
             'colunas', pc.collist,
             'colunas_detalhe', pc.detalhe,
             'chave_primaria', pk.pk,
             'foreign_keys', fk.fks,
             'check_constraints', ck.checks
           )
         ), '{}'::jsonb)
    INTO v_struct
  FROM unnest(v_tables) AS tb(t)
  LEFT JOIN per_col   pc ON pc.tab    = tb.t
  LEFT JOIN per_pk    pk ON pk.tab    = tb.t
  LEFT JOIN per_fk    fk ON fk.tab    = tb.t
  LEFT JOIN per_check ck ON ck.tab    = tb.t;

  -- schema.tabelas: mesma forma/nomes de campos da versão anterior
  -- ({ nome, colunas, colunas_detalhe, chave_primaria, foreign_keys,
  --    check_constraints }), na mesma ordem alfabética de tabelas.
  SELECT coalesce(jsonb_agg(
           jsonb_build_object(
             'nome', tb.t,
             'colunas', v_struct -> tb.t -> 'colunas',
             'colunas_detalhe', coalesce(v_struct -> tb.t -> 'colunas_detalhe', '[]'::jsonb),
             'chave_primaria', coalesce(v_struct -> tb.t -> 'chave_primaria', '[]'::jsonb),
             'foreign_keys', coalesce(v_struct -> tb.t -> 'foreign_keys', '[]'::jsonb),
             'check_constraints', coalesce(v_struct -> tb.t -> 'check_constraints', '[]'::jsonb)
           ) ORDER BY tb.t), '[]'::jsonb)
    INTO v_schema
  FROM unnest(v_tables) AS tb(t);

  -- ------------------------------------------------------------------
  -- (B) COUNTS: todas as tabelas em UMA query dinâmica (sem catálogo).
  -- ------------------------------------------------------------------
  SELECT string_agg(
           format('SELECT %L AS tbl, count(*)::bigint AS n FROM public.%I', tb.t, tb.t),
           ' UNION ALL ' ORDER BY tb.t)
    INTO v_sql
  FROM unnest(v_tables) AS tb(t);

  IF v_sql IS NOT NULL THEN
    EXECUTE 'SELECT coalesce(jsonb_object_agg(tbl, n), ''{}''::jsonb)
             FROM (' || v_sql || ') u'
      INTO v_counts;
  END IF;

  -- ------------------------------------------------------------------
  -- (C) DADOS: no loop só a query de dados de cada tabela — a lista de
  --     colunas vem da estrutura (A), JÁ com os filtros de segredo
  --     aplicados (*_encrypted, api_key*, e secret/password fora do cofre).
  --     Corrige o vazamento da v3 (SELECT * ignorava o filtro).
  -- ------------------------------------------------------------------
  FOREACH t IN ARRAY v_tables LOOP
    v_collist := v_struct -> t ->> 'colunas';
    CONTINUE WHEN v_collist IS NULL OR v_collist = '';

    EXECUTE format(
      'SELECT COALESCE(jsonb_agg(to_jsonb(x)), %L::jsonb) FROM (SELECT %s FROM public.%I) x',
      '[]'::jsonb::text, v_collist, t
    ) INTO v_rows;

    v_dados := jsonb_set(v_dados, ARRAY[t], v_rows, true);
  END LOOP;

  -- ------------------------------------------------------------------
  -- (D) Catálogo restante — cada seção é uma consulta set-based única
  --     (mesma forma de saída da v3).
  -- ------------------------------------------------------------------
  -- Enums.
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'nome', ty.typname, 'valores',
    (SELECT coalesce(jsonb_agg(e.enumlabel ORDER BY e.enumsortorder), '[]'::jsonb)
       FROM pg_enum e WHERE e.enumtypid = ty.oid)
  ) ORDER BY ty.typname), '[]'::jsonb)
    INTO v_enums
  FROM pg_type ty
  JOIN pg_namespace n ON n.oid = ty.typnamespace
  WHERE n.nspname = 'public' AND ty.typtype = 'e';

  -- Views (com colunas).
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'nome', v.view_name,
    'colunas', (SELECT coalesce(jsonb_agg(c.column_name ORDER BY c.ordinal_position), '[]'::jsonb)
                FROM information_schema.columns c
                WHERE c.table_schema = 'public' AND c.table_name = v.view_name)
  ) ORDER BY v.view_name), '[]'::jsonb)
    INTO v_views
  FROM information_schema.views v
  WHERE v.table_schema = 'public';

  -- Funções públicas (sem corpo).
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'nome', p.proname,
    'argumentos', pg_get_function_arguments(p.oid),
    'assinatura', p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')',
    'retorno', pg_get_function_result(p.oid),
    'seguranca', CASE WHEN p.prosecdef THEN 'SECURITY DEFINER' ELSE 'SECURITY INVOKER' END
  ) ORDER BY p.proname, pg_get_function_identity_arguments(p.oid)), '[]'::jsonb)
    INTO v_funcs
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.prokind IN ('f', 'p')
    AND pg_get_function_result(p.oid) <> 'trigger';

  -- RLS: policies por tabela (comando, permissivo, roles, USING, WITH CHECK).
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'tabela', c.relname,
    'policies', coalesce(pols.p, '[]'::jsonb)
  ) ORDER BY c.relname), '[]'::jsonb)
    INTO v_rls
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN LATERAL (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'nome', pol.policyname,
      'comando', pol.cmd,
      'permissivo', pol.permissive,
      'roles', to_jsonb(pol.roles),
      'using', pol.qual,
      'with_check', pol.with_check
    ) ORDER BY pol.policyname), '[]'::jsonb) AS p
    FROM pg_policies pol
    WHERE pol.schemaname = n.nspname AND pol.tablename = c.relname
  ) pols ON true
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity;

  -- Triggers por tabela (exclui internos) + função executada.
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'tabela', c.relname,
    'trigger', tg.tgname,
    'momento', CASE WHEN tg.tgtype & 64 <> 0 THEN 'INSTEAD OF'
                    WHEN tg.tgtype & 2  <> 0 THEN 'BEFORE'
                    ELSE 'AFTER' END,
    'eventos', btrim(
      CASE WHEN tg.tgtype & 4  <> 0 THEN ' INSERT'  ELSE '' END ||
      CASE WHEN tg.tgtype & 8  <> 0 THEN ' DELETE'  ELSE '' END ||
      CASE WHEN tg.tgtype & 16 <> 0 THEN ' UPDATE'  ELSE '' END ||
      CASE WHEN tg.tgtype & 32 <> 0 THEN ' TRUNCATE' ELSE '' END
    ),
    'para_cada', CASE WHEN tg.tgtype & 1 <> 0 THEN 'ROW' ELSE 'STATEMENT' END,
    'funcao', pn.nspname || '.' || pf.proname
  ) ORDER BY c.relname, tg.tgname), '[]'::jsonb)
    INTO v_triggers
  FROM pg_trigger tg
  JOIN pg_class c      ON c.oid  = tg.tgrelid
  JOIN pg_namespace cn ON cn.oid = c.relnamespace
  JOIN pg_proc pf      ON pf.oid = tg.tgfoid
  JOIN pg_namespace pn ON pn.oid = pf.pronamespace
  WHERE cn.nspname = 'public' AND NOT tg.tgisinternal;

  -- Índices por tabela (nome, colunas, unique).
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'tabela', c.relname,
    'indices', coalesce(ixs.j, '[]'::jsonb)
  ) ORDER BY c.relname), '[]'::jsonb)
    INTO v_indices
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN LATERAL (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'nome', ic.relname,
      'colunas', cols,
      'unique', i.indisunique
    ) ORDER BY ic.relname), '[]'::jsonb) AS j
    FROM pg_index i
    JOIN pg_class ic ON ic.oid = i.indexrelid
    CROSS JOIN LATERAL (
      SELECT coalesce(jsonb_agg(a.attname ORDER BY kv.ord), '[]'::jsonb) AS cols
      FROM unnest(i.indkey) WITH ORDINALITY AS kv(attnum, ord)
      JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = kv.attnum
    ) c2
    WHERE i.indrelid = c.oid AND NOT i.indisprimary
  ) ixs ON true
  WHERE n.nspname = 'public' AND c.relkind = 'r';

  -- meta.migracoes (graceful se inacessível).
  BEGIN
    SELECT coalesce(jsonb_agg(jsonb_build_object('versao', version, 'nome', name) ORDER BY version), '[]'::jsonb)
      INTO v_migracoes
    FROM supabase_migrations.schema_migrations;
  EXCEPTION WHEN OTHERS THEN
    v_migracoes := NULL;
  END;

  -- meta.usuarios_auth (sem hashes/tokens).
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
    SELECT coalesce(jsonb_agg(jsonb_build_object(
             'bucket', b.name,
             'publico', b.public,
             'objetos', coalesce(cnt.n, 0)
           ) ORDER BY b.name), '[]'::jsonb)
      INTO v_storage
    FROM storage.buckets b
    LEFT JOIN LATERAL (
      SELECT count(*) AS n FROM storage.objects o WHERE o.bucket_id = b.name
    ) cnt ON true;
  EXCEPTION WHEN OTHERS THEN
    v_storage := NULL;
  END;

  -- Instruções completas geradas pelo frontend (fallback simples se ausentes).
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
    'migracoes', v_migracoes,
    'usuarios_auth', v_usuarios,
    'storage', v_storage,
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

-- ---------------------------------------------------------------------------
-- master_restore_backup: blindagem de timeout (SET LOCAL) — mesma camada da
-- export. As varreduras de catálogo por tabela (PK + colunas, 2 por tabela)
-- e os uperts por linha permanecem: cada um é rápido; o caro era o padrão da
-- export, que já foi eliminado.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.master_restore_backup(
  p_payload jsonb,
  p_mode text DEFAULT 'merge'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_dados jsonb;
  v_payload_tables text[] := '{}';
  v_final text[] := '{}';
  v_ordem text[] := ARRAY[
    -- Nível 1: identidade (perfis; FKs de dados apontam para auth.users,
    -- que NÃO é restaurado — usuário precisa existir no servidor destino).
    'profiles',
    -- Nível 2: catálogos globais e raízes
    'jiu_categories', 'decks', 'foods', 'custom_foods', 'global_exercises',
    'site_settings', 'ai_config', 'ai_pricing', 'ai_provider_settings',
    -- Nível 3: pais de segundo nível
    'groups', 'posts', 'workout_plans', 'notebooks', 'diet_plans',
    'nutrition_recipes', 'investment_goals', 'investments', 'bank_accounts',
    'payment_methods', 'finance_categories', 'professional_patients',
    'professional_locations',
    -- Nível 4: filhos diretos
    'ai_usage_logs',
    'group_members', 'group_member_tags', 'group_member_events', 'group_polls',
    'group_posts', 'group_poll_options', 'group_poll_votes',
    'post_comments', 'post_likes', 'user_blocks', 'moderation_actions',
    'note_references', 'notes', 'flashcards', 'review_logs',
    'habits', 'tasks', 'diet_plan_items', 'recipe_ingredients',
    'investment_transactions', 'transactions', 'professional_appointments',
    'professional_notes',
    -- Nível 5: folhas
    'body_metrics', 'bowel_logs', 'daily_checklist', 'fasting_logs',
    'jiu_techniques', 'jiu_trainings', 'meal_logs', 'metabolic_logs',
    'mind_events', 'mind_journals', 'nutrition_macro_goals',
    'nutrition_micro_goals', 'passwords', 'task_settings', 'urine_logs',
    'vital_signs', 'workout_sessions', 'workout_exercises'
  ];
  t text;
  v_desconhecidas text[];
  i int;
  v_linhas jsonb;
  v_linha jsonb;
  v_pk_cols text[];
  v_cols text[];
  v_col text;
  v_col_types jsonb;
  v_fmt text;
  v_elem text;
  v_jval jsonb;
  v_expr text;
  v_exprs jsonb;
  v_insert_cols text;
  v_insert_vals text;
  v_conflict text;
  v_where text;
  v_exists boolean;
  v_inseridas bigint := 0;
  v_atualizadas bigint := 0;
  v_puladas bigint := 0;
  v_erros bigint := 0;
  v_msgs text[] := '{}';
  v_msg text;
  v_del_msgs jsonb := '{}'::jsonb;
  v_tot_ins bigint := 0;
  v_tot_upd bigint := 0;
  v_tot_pul bigint := 0;
  v_tot_err bigint := 0;
  v_relatorio jsonb := '{}'::jsonb;
  v_uid uuid;
BEGIN
  -- Blindagem de timeout: restauração longa (tabela a tabela, linha a linha).
  SET LOCAL statement_timeout = 0;
  SET LOCAL lock_timeout = '8s';

  -- (1) Checagem de role: apenas master restaura.
  IF NOT public.is_master() THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores Master podem restaurar backup.';
  END IF;

  -- (2) Validação do payload.
  IF p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object' THEN
    RAISE EXCEPTION 'Arquivo inválido: esperado um objeto JSON de backup Taoli.';
  END IF;
  IF p_payload->'meta' IS NULL OR p_payload->'meta'->>'app' IS DISTINCT FROM 'Taoli' THEN
    RAISE EXCEPTION 'Arquivo inválido: este JSON não é um backup Taoli (meta.app != "Taoli").';
  END IF;
  v_dados := p_payload->'dados';
  IF v_dados IS NULL OR jsonb_typeof(v_dados) <> 'object' THEN
    RAISE EXCEPTION 'Arquivo inválido: seção "dados" ausente ou malformada.';
  END IF;
  IF p_mode NOT IN ('merge', 'replace') THEN
    RAISE EXCEPTION 'Modo inválido: use "merge" ou "replace".';
  END IF;

  -- (3) Tabelas presentes no payload — apenas identificadores simples.
  FOR t IN SELECT k FROM jsonb_object_keys(v_dados) AS k ORDER BY k LOOP
    IF t ~ '^[a-zA-Z_][a-zA-Z0-9_]*$' THEN
      v_payload_tables := array_append(v_payload_tables, t);
    ELSE
      v_relatorio := jsonb_set(v_relatorio, ARRAY[t], jsonb_build_object(
        'lidas', jsonb_array_length(v_dados->t),
        'inseridas', 0, 'atualizadas', 0, 'puladas', 0, 'erros',
          jsonb_array_length(v_dados->t),
        'erros_msgs', to_jsonb(ARRAY['Nome de tabela inválido no backup — ignorada.'])), true);
      v_tot_err := v_tot_err + jsonb_array_length(v_dados->t);
    END IF;
  END LOOP;

  -- (4) Ordem de dependência: embutida primeiro (pais antes de filhos),
  -- depois quaisquer tabelas desconhecidas (schema evoluiu) em ordem alfabética.
  FOREACH t IN ARRAY v_ordem LOOP
    IF v_dados ? t THEN
      v_final := array_append(v_final, t);
    END IF;
  END LOOP;
  SELECT coalesce(array_agg(x ORDER BY x), ARRAY[]::text[]) INTO v_desconhecidas
  FROM unnest(v_payload_tables) AS x
  WHERE NOT (x = ANY (v_ordem));
  v_final := array_cat(v_final, v_desconhecidas);

  -- (5) Modo replace: apaga TUDO das tabelas do backup ANTES de inserir,
  -- filhos antes dos pais (ordem reversa) para não violar FK.
  IF p_mode = 'replace' THEN
    IF v_final IS NOT NULL AND array_length(v_final, 1) IS NOT NULL THEN
      FOR i IN REVERSE array_length(v_final, 1)..1 LOOP
        t := v_final[i];
        BEGIN
          EXECUTE format('DELETE FROM public.%I', t);
        EXCEPTION WHEN OTHERS THEN
          GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
          v_del_msgs := jsonb_set(v_del_msgs, ARRAY[t],
            to_jsonb('Falha ao apagar linhas existentes: ' || v_msg));
        END;
      END LOOP;
    END IF;
  END IF;

  -- (6) Percorre tabela a tabela (pais antes de filhos). Uma tabela com erro
  -- não bloqueia as demais — o relatório acumula tudo.
  FOREACH t IN ARRAY v_final LOOP
    v_linhas := v_dados->t;
    IF v_linhas IS NULL OR jsonb_typeof(v_linhas) <> 'array' THEN
      CONTINUE;
    END IF;

    v_inseridas := 0; v_atualizadas := 0; v_puladas := 0; v_erros := 0;
    v_msgs := '{}';

    -- Tabela vazia no backup: nada a restaurar (limpeza já feita no replace).
    IF jsonb_array_length(v_linhas) = 0 THEN
      v_relatorio := jsonb_set(v_relatorio, ARRAY[t], jsonb_build_object(
        'lidas', 0, 'inseridas', 0, 'atualizadas', 0, 'puladas', 0, 'erros', 0), true);
      CONTINUE;
    END IF;

    -- Falha na limpeza do replace vira erro desta tabela (mantém msg).
    IF v_del_msgs ? t THEN
      v_msgs := array_append(v_msgs, v_del_msgs->>t);
      v_erros := v_erros + 1;
    END IF;

    -- Tabela existe no banco atual?
    IF to_regclass('public.' || quote_ident(t)) IS NULL THEN
      v_erros := v_erros + jsonb_array_length(v_linhas);
      v_msgs := array_append(v_msgs, 'Tabela não existe no banco atual (schema evoluiu?) — linhas ignoradas.');
      v_tot_err := v_tot_err + jsonb_array_length(v_linhas);
      v_relatorio := jsonb_set(v_relatorio, ARRAY[t], jsonb_build_object(
        'lidas', jsonb_array_length(v_linhas), 'inseridas', 0, 'atualizadas', 0,
        'puladas', 0, 'erros', v_erros, 'erros_msgs', to_jsonb(v_msgs)), true);
      CONTINUE;
    END IF;

    -- PK da tabela.
    SELECT coalesce(array_agg(a.attname ORDER BY a.attnum), ARRAY[]::text[])
      INTO v_pk_cols
    FROM pg_index idx
    JOIN pg_attribute a ON a.attrelid = idx.indrelid AND a.attnum = ANY (idx.indkey)
    WHERE idx.indrelid = to_regclass('public.' || quote_ident(t))
      AND idx.indisprimary;

    IF v_pk_cols IS NULL OR array_length(v_pk_cols, 1) IS NULL THEN
      v_erros := v_erros + jsonb_array_length(v_linhas);
      v_msgs := array_append(v_msgs, 'Tabela sem chave primária — não restaurável.');
      v_tot_err := v_tot_err + jsonb_array_length(v_linhas);
      v_relatorio := jsonb_set(v_relatorio, ARRAY[t], jsonb_build_object(
        'lidas', jsonb_array_length(v_linhas), 'inseridas', 0, 'atualizadas', 0,
        'puladas', 0, 'erros', v_erros, 'erros_msgs', to_jsonb(v_msgs)), true);
      CONTINUE;
    END IF;

    -- Colunas permitidas: existem na tabela atual E não são segredos.
    -- (Linha a linha, chave ausente no backup => NULL; coluna extra no backup
    -- que não existe na tabela => descartada.)
    -- Segredos sempre descartados: *_encrypted, api_key*, *secret*,
    -- *password* (exceto o cofre `passwords`, cuja coluna `password` é o dado).
    SELECT coalesce(array_agg(c.column_name ORDER BY c.ordinal_position), ARRAY[]::text[]),
           coalesce(jsonb_object_agg(c.column_name, format_type(a.atttypid, a.atttypmod)), '{}'::jsonb)
      INTO v_cols, v_col_types
    FROM information_schema.columns c
    JOIN pg_attribute a
      ON a.attrelid = to_regclass('public.' || quote_ident(t))
     AND a.attname = c.column_name AND a.attnum > 0 AND NOT a.attisdropped
    WHERE c.table_schema = 'public'
      AND c.table_name = t
      AND c.column_name !~* 'encrypted'
      AND c.column_name !~* 'api_key'
      AND (
        t = 'passwords'
        OR (c.column_name !~* 'secret' AND c.column_name !~* 'password')
      );

    IF v_cols IS NULL OR array_length(v_cols, 1) IS NULL THEN
      v_erros := v_erros + jsonb_array_length(v_linhas);
      v_msgs := array_append(v_msgs, 'Nenhuma coluna do backup existe na tabela atual.');
      v_tot_err := v_tot_err + jsonb_array_length(v_linhas);
      v_relatorio := jsonb_set(v_relatorio, ARRAY[t], jsonb_build_object(
        'lidas', jsonb_array_length(v_linhas), 'inseridas', 0, 'atualizadas', 0,
        'puladas', 0, 'erros', v_erros, 'erros_msgs', to_jsonb(v_msgs)), true);
      CONTINUE;
    END IF;

    v_insert_cols := (SELECT string_agg(quote_ident(c), ', ') FROM unnest(v_cols) AS c);

    IF p_mode = 'merge' THEN
      IF (SELECT count(*) FROM unnest(v_cols) AS c WHERE NOT (c = ANY (v_pk_cols))) = 0 THEN
        -- Tabela cujas colunas são todas PK (ex.: user_blocks, group_members).
        v_conflict := format('ON CONFLICT (%s) DO NOTHING',
          (SELECT string_agg(quote_ident(c), ', ') FROM unnest(v_pk_cols) AS c));
      ELSE
        v_conflict := format('ON CONFLICT (%s) DO UPDATE SET %s',
          (SELECT string_agg(quote_ident(c), ', ') FROM unnest(v_pk_cols) AS c),
          (SELECT string_agg(format('%I = EXCLUDED.%I', c, c), ', ')
             FROM unnest(v_cols) AS c
            WHERE NOT (c = ANY (v_pk_cols))));
      END IF;
    END IF;

    -- (7) Linha a linha: monta expressões SQL tipadas a partir do jsonb.
    FOREACH v_linha IN ARRAY v_linhas LOOP
      BEGIN
        IF jsonb_typeof(v_linha) <> 'object' THEN
          v_puladas := v_puladas + 1;
          CONTINUE;
        END IF;

        v_exprs := '{}'::jsonb;
        FOREACH v_col IN ARRAY v_cols LOOP
          v_jval := v_linha->v_col;
          v_fmt := v_col_types->>v_col;
          IF v_jval IS NULL OR v_jval = 'null'::jsonb THEN
            v_expr := NULL;
          ELSIF v_fmt LIKE '%[]' THEN
            -- Array nativo (_int4, _text, _uuid…): elemento a elemento.
            IF jsonb_typeof(v_jval) <> 'array' THEN
              RAISE EXCEPTION 'Coluna %: esperado array, recebido %', v_col, jsonb_typeof(v_jval);
            END IF;
            v_elem := left(v_fmt, length(v_fmt) - 2);
            SELECT 'ARRAY[' || coalesce(string_agg(
                     CASE WHEN e IS NULL THEN 'NULL' ELSE quote_literal(e) END
                       || '::' || v_elem, ', '), '') || ']::' || v_fmt
              INTO v_expr
            FROM jsonb_array_elements_text(v_jval) AS e;
          ELSIF v_fmt IN ('jsonb', 'json') THEN
            v_expr := format('%L', v_jval::text) || '::' || v_fmt;
          ELSE
            -- Escalar (texto, número, booleano, data…): literal tipado.
            v_expr := format('%L', v_jval #>> '{}');
          END IF;
          v_exprs := jsonb_set(v_exprs, ARRAY[v_col], to_jsonb(v_expr));
        END LOOP;

        v_insert_vals := (SELECT string_agg(coalesce(v_exprs->>c, 'NULL'), ', ')
                          FROM unnest(v_cols) AS c);

        IF p_mode = 'merge' THEN
          v_where := (SELECT string_agg(quote_ident(c) || ' = ' || coalesce(v_exprs->>c, 'NULL'), ' AND ')
                      FROM unnest(v_pk_cols) AS c);
          EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I WHERE %s)', t, v_where)
            INTO v_exists;
          EXECUTE format('INSERT INTO public.%I (%s) VALUES (%s) %s',
            t, v_insert_cols, v_insert_vals, v_conflict);
        ELSE
          v_exists := false;
          EXECUTE format('INSERT INTO public.%I (%s) VALUES (%s)',
            t, v_insert_cols, v_insert_vals);
        END IF;

        IF v_exists THEN
          v_atualizadas := v_atualizadas + 1;
        ELSE
          v_inseridas := v_inseridas + 1;
        END IF;
      EXCEPTION WHEN OTHERS THEN
        v_erros := v_erros + 1;
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        v_msgs := array_append(v_msgs, v_msg);
      END;
    END LOOP;

    v_tot_ins := v_tot_ins + v_inseridas;
    v_tot_upd := v_tot_upd + v_atualizadas;
    v_tot_pul := v_tot_pul + v_puladas;
    v_tot_err := v_tot_err + v_erros;

    v_relatorio := jsonb_set(v_relatorio, ARRAY[t],
      jsonb_strip_nulls(jsonb_build_object(
        'lidas', jsonb_array_length(v_linhas),
        'inseridas', v_inseridas,
        'atualizadas', v_atualizadas,
        'puladas', v_puladas,
        'erros', v_erros,
        'erros_msgs', CASE WHEN array_length(v_msgs, 1) > 0 THEN to_jsonb(v_msgs) END
      )), true);
  END LOOP;

  v_uid := auth.uid();

  RETURN jsonb_build_object(
    'resumo', jsonb_build_object(
      'modo', p_mode,
      'tabelas', (SELECT count(*) FROM jsonb_object_keys(v_dados)),
      'inseridas', v_tot_ins,
      'atualizadas', v_tot_upd,
      'puladas', v_tot_pul,
      'erros', v_tot_err,
      'restaurado_em', to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
      'restaurado_por_uid', v_uid
    ),
    'tabelas', v_relatorio
  );
END;
$$;

REVOKE ALL ON FUNCTION public.master_restore_backup(jsonb, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.master_restore_backup(jsonb, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.master_restore_backup(jsonb, text) TO authenticated;
