-- Migration: master_export_backup_schema_enriched
-- CREATE OR REPLACE de public.master_export_backup(p_include_passwords boolean),
-- enriquecendo a seção `schema` do backup (o import master_restore_backup lê
-- apenas `dados` e `meta.counts` — a estrutura nova é ADITIVA e não quebra nada).
--
-- Preservado EXATAMENTE da versão anterior:
--   * checagem public.is_master() na primeira linha (RAISE EXCEPTION p/ não-master);
--   * parâmetro p_include_passwords (cofre `passwords` só entra se true);
--   * filtros de segredos: colunas *_encrypted e api_key* sempre removidas e,
--     em tabelas que não o cofre, também *secret* / *password*;
--   * varredura dinâmica de todas as BASE TABLE do schema public;
--   * chaves de topo { meta, schema, dados } e meta.counts.
--
-- Novidades (aditivas):
--   schema.tabelas[]  — por tabela: colunas (nomes, como antes), colunas_detalhe
--                       (tipo exato via format_type, nullable, default), chave_primaria,
--                       foreign_keys (de/para + on_update/on_delete) e check_constraints;
--   schema.enums      — tipos ENUM do schema public com valores em ordem;
--   schema.views      — views do public (ex.: public_profiles) com colunas;
--   schema.funcoes    — funções/RPCs públicas: nome + argumentos + retorno, SEM corpo;
--   schema.rls        — por tabela com RLS: policies (comando, permissivo, roles,
--                       USING, WITH CHECK);
--   schema.triggers   — triggers por tabela, evento e função executada;
--   schema.indices    — índices por tabela (nome, colunas, unique);
--   meta.migracoes    — migrações aplicadas (supabase_migrations.schema_migrations),
--                       tratadas gracefully se inacessíveis;
--   meta.usuarios_auth— resumo de auth.users SEM hashed_password/tokens/confirmação;
--   meta.storage      — buckets + contagem de objetos (sem caminhos);
--   meta.versao_formato — marcador 2 (novo layout aditivo).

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
  -- novos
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

    v_oid := to_regclass(format('public.%I', t));

    -- Linhas da tabela (com as colunas filtradas), preservando UUIDs e tipos.
    EXECUTE format(
      'SELECT coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) FROM (SELECT %s FROM public.%I) x',
      v_collist, t
    ) INTO v_rows;

    EXECUTE format('SELECT count(*) FROM public.%I', t) INTO v_count;

    v_dados := jsonb_set(v_dados, ARRAY[t], v_rows, true);
    v_counts := jsonb_set(v_counts, ARRAY[t], to_jsonb(v_count), true);

    -- Detalhe de colunas (mesmos filtros de segredo): tipo exato, nullable, default.
    v_col_detalhe := (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'nome', a.attname,
                 'tipo', pg_catalog.format_type(a.atttypid, a.atttypmod),
                 'nullable', NOT a.attnotnull,
                 'default', pg_catalog.pg_get_expr(ad.adbin, ad.adrelid)
               ) ORDER BY a.attnum), '[]'::jsonb)
      FROM pg_catalog.pg_attribute a
      LEFT JOIN pg_catalog.pg_attrdef ad
             ON ad.adrelid = a.attrelid AND ad.adnum = a.attnum
      WHERE a.attrelid = v_oid
        AND a.attnum > 0
        AND NOT a.attisdropped
        AND a.attname !~* 'encrypted'
        AND a.attname !~* 'api_key'
        AND (
          t = 'passwords'
          OR (a.attname !~* 'secret' AND a.attname !~* 'password')
        )
    );

    -- Chave primária (colunas em ordem).
    v_pk := (
      SELECT coalesce(jsonb_agg(att.attname ORDER BY kv.ord), '[]'::jsonb)
      FROM pg_catalog.pg_index i
      CROSS JOIN LATERAL unnest(i.indkey) WITH ORDINALITY AS kv(attnum, ord)
      JOIN pg_catalog.pg_attribute att
        ON att.attrelid = i.indrelid AND att.attnum = kv.attnum
      WHERE i.indrelid = v_oid
        AND i.indisprimary
    );

    -- Foreign keys: coluna local -> tabela/coluna referenciada + ações.
    v_fks := (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'constraint', con.conname,
                 'coluna', src.attname,
                 'ref_schema', rn.nspname,
                 'ref_tabela', rc.relname,
                 'ref_coluna', tgt.attname,
                 'on_update', CASE con.confupdtype
                                WHEN 'a' THEN 'NO ACTION' WHEN 'r' THEN 'RESTRICT'
                                WHEN 'c' THEN 'CASCADE' WHEN 'n' THEN 'SET NULL'
                                WHEN 'd' THEN 'SET DEFAULT' ELSE con.confupdtype::text
                              END,
                 'on_delete', CASE con.confdeltype
                                WHEN 'a' THEN 'NO ACTION' WHEN 'r' THEN 'RESTRICT'
                                WHEN 'c' THEN 'CASCADE' WHEN 'n' THEN 'SET NULL'
                                WHEN 'd' THEN 'SET DEFAULT' ELSE con.confdeltype::text
                              END
               ) ORDER BY con.conname, ck.ord), '[]'::jsonb)
      FROM pg_catalog.pg_constraint con
      JOIN pg_catalog.pg_class rc  ON rc.oid  = con.confrelid
      JOIN pg_catalog.pg_namespace rn ON rn.oid = rc.relnamespace
      CROSS JOIN LATERAL unnest(con.conkey)  WITH ORDINALITY AS ck(attnum, ord)
      JOIN LATERAL unnest(con.confkey) WITH ORDINALITY AS fk(attnum, ford)
        ON fk.ford = ck.ord
      JOIN pg_catalog.pg_attribute src
        ON src.attrelid = con.conrelid AND src.attnum = ck.attnum
      JOIN pg_catalog.pg_attribute tgt
        ON tgt.attrelid = con.confrelid AND tgt.attnum = fk.attnum
      WHERE con.contype = 'f'
        AND con.conrelid = v_oid
    );

    -- CHECK constraints: nome + expressão.
    v_checks := (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'nome', con.conname,
                 'expressao', pg_catalog.pg_get_expr(con.conbin, con.conrelid)
               ) ORDER BY con.conname), '[]'::jsonb)
      FROM pg_catalog.pg_constraint con
      WHERE con.contype = 'c'
        AND con.conrelid = v_oid
    );

    -- Índices declarados (além da PK): nome, colunas, unique.
    v_indices_tab := (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'nome', ic.relname,
                 'colunas', cols,
                 'unique', i.indisunique
               ) ORDER BY ic.relname), '[]'::jsonb)
      FROM pg_catalog.pg_index i
      JOIN pg_catalog.pg_class ic ON ic.oid = i.indexrelid
      CROSS JOIN LATERAL (
        SELECT coalesce(jsonb_agg(att.attname ORDER BY kv.ord), '[]'::jsonb) AS cols
        FROM unnest(i.indkey) WITH ORDINALITY AS kv(attnum, ord)
        JOIN pg_catalog.pg_attribute att
          ON att.attrelid = i.indrelid AND att.attnum = kv.attnum
      ) c
      WHERE i.indrelid = v_oid
        AND NOT i.indisprimary
    );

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
      ),
      'colunas_detalhe', v_col_detalhe,
      'chave_primaria', v_pk,
      'foreign_keys', v_fks,
      'check_constraints', v_checks
    ));

    -- Índices por tabela entram numa subseção própria (schema.indices).
    v_indices := v_indices || to_jsonb(jsonb_build_object(
      'tabela', t,
      'indices', v_indices_tab
    ));
  END LOOP;

  -- Enums do schema public (valores em ordem de declaração).
  v_enums := (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
               'nome', t.typname,
               'valores', (
                 SELECT jsonb_agg(e.enumlabel ORDER BY e.enumsortorder)
                 FROM pg_catalog.pg_enum e
                 WHERE e.enumtypid = t.oid
               )
             ) ORDER BY t.typname), '[]'::jsonb)
    FROM pg_catalog.pg_type t
    JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typtype = 'e'
      AND n.nspname = 'public'
  );

  -- Views do schema public (ex.: public_profiles) com colunas.
  v_views := (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
               'nome', tv.table_name,
               'colunas', (
                 SELECT coalesce(jsonb_agg(c.column_name ORDER BY c.ordinal_position), '[]'::jsonb)
                 FROM information_schema.columns c
                 WHERE c.table_schema = 'public'
                   AND c.table_name = tv.table_name
               )
             ) ORDER BY tv.table_name), '[]'::jsonb)
    FROM information_schema.tables tv
    WHERE tv.table_schema = 'public'
      AND tv.table_type = 'VIEW'
  );

  -- Funções/RPCs públicas: assinatura (argumentos + retorno), SEM corpo.
  v_funcs := (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
               'nome', p.proname,
               'argumentos', pg_catalog.pg_get_function_arguments(p.oid),
               'assinatura', p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')',
               'retorno', pg_catalog.pg_get_function_result(p.oid),
               'seguranca', CASE WHEN p.prosecdef THEN 'SECURITY DEFINER' ELSE 'SECURITY INVOKER' END
             ) ORDER BY p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid)), '[]'::jsonb)
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prokind IN ('f', 'p')
      AND pg_catalog.pg_get_function_result(p.oid) <> 'trigger'
  );

  -- RLS: tabelas com RLS habilitado + policies (comando, permissivo, roles, USING, WITH CHECK).
  v_rls := (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
               'tabela', c.relname,
               'policies', coalesce(pols.p, '[]'::jsonb)
             ) ORDER BY c.relname), '[]'::jsonb)
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN LATERAL (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'nome', pol.policyname,
                 'comando', pol.cmd,
                 'permissivo', pol.permissive,
                 'roles', to_jsonb(pol.roles),
                 'using', pol.qual,
                 'with_check', pol.with_check
               ) ORDER BY pol.policyname), '[]'::jsonb) AS p
      FROM pg_catalog.pg_policies pol
      WHERE pol.schemaname = n.nspname
        AND pol.tablename = c.relname
    ) pols ON true
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND c.relrowsecurity
  );

  -- Triggers por tabela (exclui os internos do sistema) + função executada.
  v_triggers := (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
               'tabela', c.relname,
               'trigger', tg.tgname,
               'momento', CASE
                            WHEN tg.tgtype & 64 <> 0 THEN 'INSTEAD OF'
                            WHEN tg.tgtype & 2  <> 0 THEN 'BEFORE'
                            ELSE 'AFTER'
                          END,
               'eventos', btrim(
                 CASE WHEN tg.tgtype & 4  <> 0 THEN ' INSERT'  ELSE '' END ||
                 CASE WHEN tg.tgtype & 8  <> 0 THEN ' DELETE'  ELSE '' END ||
                 CASE WHEN tg.tgtype & 16 <> 0 THEN ' UPDATE'  ELSE '' END ||
                 CASE WHEN tg.tgtype & 32 <> 0 THEN ' TRUNCATE' ELSE '' END
               ),
               'para_cada', CASE WHEN tg.tgtype & 1 <> 0 THEN 'ROW' ELSE 'STATEMENT' END,
               'funcao', pn.nspname || '.' || pf.proname
             ) ORDER BY c.relname, tg.tgname), '[]'::jsonb)
    FROM pg_catalog.pg_trigger tg
    JOIN pg_catalog.pg_class c       ON c.oid  = tg.tgrelid
    JOIN pg_catalog.pg_namespace cn  ON cn.oid = c.relnamespace
    JOIN pg_catalog.pg_proc pf       ON pf.oid = tg.tgfoid
    JOIN pg_catalog.pg_namespace pn  ON pn.oid = pf.pronamespace
    WHERE cn.nspname = 'public'
      AND NOT tg.tgisinternal
  );

  v_uid := auth.uid();
  SELECT email INTO v_email FROM public.profiles WHERE id = v_uid;

  -- Migrações aplicadas (version + name, ordenadas). Se a tabela de migrações
  -- não for acessível, degrade gracefully para null (backup segue válido).
  BEGIN
    SELECT coalesce(jsonb_agg(jsonb_build_object(
               'versao', version,
               'nome', name
             ) ORDER BY version), '[]'::jsonb)
      INTO v_migracoes
    FROM supabase_migrations.schema_migrations;
  EXCEPTION WHEN OTHERS THEN
    v_migracoes := NULL;
  END;

  -- Resumo de auth.users — NUNCA inclui encrypted_password, tokens ou hashes.
  BEGIN
    SELECT coalesce(jsonb_agg(jsonb_build_object(
               'id', u.id,
               'email', u.email,
               'email_confirmado_em', u.email_confirmed_at,
               'ultimo_login_em', u.last_sign_in_at,
               'criado_em', u.created_at
             ) ORDER BY u.created_at, u.id), '[]'::jsonb)
      INTO v_usuarios
    FROM auth.users u;
  EXCEPTION WHEN OTHERS THEN
    v_usuarios := NULL;
  END;

  -- Storage: buckets (nome + público) e contagem de objetos — sem caminhos.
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

  v_meta := jsonb_build_object(
    'app', 'Taoli',
    'gerado_em', to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'gerado_por_uid', v_uid,
    'gerado_por', v_email,
    'include_passwords', COALESCE(p_include_passwords, false),
    'versao_formato', 2,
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
    'instrucoes_reconstrucao', jsonb_build_array(
      'Este arquivo é um backup completo do sistema Taoli (formato v2).',
      'Restaure com a RPC master_restore_backup(arquivo, confirmacao) — ela cria as tabelas na ordem correta respeitando foreign keys.',
      'schema.tabelas traz colunas (nomes + tipo exato, nullable, default), chave primária, foreign keys (de/para) e CHECKs de cada tabela.',
      'schema.enums, schema.views, schema.funcoes (sem corpo), schema.rls (policies) e schema.triggers/indices descrevem o restante do banco.',
      'meta.migracoes lista as migrações aplicadas na origem; meta.usuarios_auth traz os usuários (sem hashes/tokens); meta.storage os buckets.',
      'Segredos nunca saem: colunas *_encrypted e api_key* são sempre removidas; senhas do cofre só entram com p_include_passwords = true.'
    ),
    'dados', v_dados
  );
END;
$$;

REVOKE ALL ON FUNCTION public.master_export_backup(boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.master_export_backup(boolean) FROM anon;
GRANT EXECUTE ON FUNCTION public.master_export_backup(boolean) TO authenticated;
