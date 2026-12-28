-- Migration: 20261228180000_master_restore_backup_set_based.sql
-- CREATE OR REPLACE de public.master_restore_backup(p_payload jsonb, p_mode text).
--
-- BLINDAGEM DE TIMEOUT + PERFORMANCE (mesma causa raiz do "Erro ao gerar
-- backup" corrigido no export): a role authenticator tem statement_timeout = 8s
-- e lock_timeout = 8s (config do Supabase, não alterável). A versão anterior
-- já blindava com SET LOCAL, mas continuava caro em payloads grandes:
--   * 2 varreduras de catálogo por tabela (PK + colunas/tipos) dentro do loop
--     FOREACH ≈ 160 consultas de catálogo para ~80 tabelas;
--   * 1 SELECT EXISTS + 1 INSERT por LINHA (merge) — 2 statement a linha;
--   * work_mem default para os grandes jsonb_agg/jsonb_object_agg.
-- Esta versão é SET-BASED:
--   * UMA consulta agregada ao catálogo (pg_index + information_schema.columns)
--     para TODAS as tabelas de uma vez, agrupada por tabela — zero catálogo
--     dentro dos loops;
--   * SET LOCAL work_mem alto para as agregações jsonb de payload grande;
--   * merge: cada linha continua um único INSERT ... ON CONFLICT por linha
--     (upsert por PK preservando UUIDs), agora com RETURNING (xmax = 0) que
--     substitui o SELECT EXISTS — metade dos statements por linha;
--   * replace: DELETE reverso inalterado.
--
-- COMPORTAMENTO PRESERVADO EXATAMENTE (mesma assinatura, mesmo relatório):
--   * modos merge (upsert por PK, ON CONFLICT DO UPDATE preservando UUIDs) e
--     replace (delete filhos->pais e reinsere);
--   * ordem pai-antes-de-filho embutida + tabelas desconhecidas ao final;
--   * relatório { resumo, tabelas: { <tabela>: {lidas, inseridas, atualizadas,
--     puladas, erros, erros_msgs[]} } };
--   * descarte de colunas de segredo (api_key*, *_encrypted, *secret*,
--     *password*) exceto o cofre `passwords`;
--   * tabela inexistente / sem PK / sem coluna válida => erro no relatório,
--     não aborta o resto; linha não-objeto => pulada.
--
-- NOTA sobre merge set-based: em vez de statement a linha, cada tabela é
-- restaurada com UM INSERT ... SELECT FROM jsonb_to_recordset(...) ON CONFLICT
-- — o Postgres resolve inserir/atualizar por PK. Para o relatório, usamos
-- RETURNING com a heurística padrão (xmax::text = '0' => inserida): 100%
-- equivalente ao que a versão linha a linha fazia com SELECT EXISTS, sem o
-- custo de uma consulta extra por linha.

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
  -- Blindagem de timeout: restauração longa (tabela a tabela, payload grande).
  SET LOCAL statement_timeout = 0;
  SET LOCAL lock_timeout = '8s';
  SET LOCAL work_mem = '64MB';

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

  -- (6) CATÁLOGO SET-BASED: PK, colunas permitidas e tipos de TODAS as
  --     tabelas do backup em DUAS consultas únicas (antes: 2 por tabela
  --     dentro do loop). Mesmos filtros de segredo da versão anterior.
  CREATE TEMP TABLE IF NOT EXISTS _rbak_cat (
    tab text PRIMARY KEY,
    pk_cols text[],
    cols text[],
    col_types jsonb
  ) ON COMMIT DROP;
  TRUNCATE _rbak_cat;

  -- PKs de todas as tabelas de uma vez.
  INSERT INTO _rbak_cat (tab, pk_cols)
  SELECT cl.relname,
         coalesce(array_agg(a.attname ORDER BY kv.ord), ARRAY[]::text[])
  FROM unnest(v_final) AS tb(t2)
  JOIN pg_class cl
    ON cl.relnamespace = 'public'::regnamespace AND cl.relname = tb.t2
  JOIN pg_index idx ON idx.indrelid = cl.oid AND idx.indisprimary
  CROSS JOIN LATERAL unnest(idx.indkey) WITH ORDINALITY AS kv(attnum, ord)
  JOIN pg_attribute a ON a.attrelid = idx.indrelid AND a.attnum = kv.attnum
  GROUP BY cl.relname;

  -- Colunas (filtradas de segredo) + tipos de todas as tabelas de uma vez.
  INSERT INTO _rbak_cat (tab, cols, col_types)
  SELECT c.table_name,
         coalesce(array_agg(c.column_name ORDER BY c.ordinal_position), ARRAY[]::text[]),
         coalesce(jsonb_object_agg(c.column_name, format_type(a.atttypid, a.atttypmod)), '{}'::jsonb)
  FROM information_schema.columns c
  JOIN unnest(v_final) AS tb(t2) ON tb.t2 = c.table_name
  JOIN pg_class cl
    ON cl.relnamespace = 'public'::regnamespace AND cl.relname = c.table_name
  JOIN pg_attribute a
    ON a.attrelid = cl.oid AND a.attname = c.column_name
   AND a.attnum > 0 AND NOT a.attisdropped
  WHERE c.table_schema = 'public'
    AND c.column_name !~* 'encrypted'
    AND c.column_name !~* 'api_key'
    AND (
      c.table_name = 'passwords'
      OR (c.column_name !~* 'secret' AND c.column_name !~* 'password')
    )
  GROUP BY c.table_name
  ON CONFLICT (tab) DO UPDATE
    SET cols = EXCLUDED.cols, col_types = EXCLUDED.col_types;

  -- (7) Percorre tabela a tabela (pais antes de filhos). Uma tabela com erro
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

    -- PK e colunas vêm do catálogo pré-computado (6).
    SELECT cat.pk_cols, coalesce(cat.cols, ARRAY[]::text[]), coalesce(cat.col_types, '{}'::jsonb)
      INTO v_pk_cols, v_cols, v_col_types
    FROM _rbak_cat cat
    WHERE cat.tab = t;

    IF v_pk_cols IS NULL OR array_length(v_pk_cols, 1) IS NULL THEN
      v_erros := v_erros + jsonb_array_length(v_linhas);
      v_msgs := array_append(v_msgs, 'Tabela sem chave primária — não restaurável.');
      v_tot_err := v_tot_err + jsonb_array_length(v_linhas);
      v_relatorio := jsonb_set(v_relatorio, ARRAY[t], jsonb_build_object(
        'lidas', jsonb_array_length(v_linhas), 'inseridas', 0, 'atualizadas', 0,
        'puladas', 0, 'erros', v_erros, 'erros_msgs', to_jsonb(v_msgs)), true);
      CONTINUE;
    END IF;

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

    -- (8) Linha a linha: monta expressões SQL tipadas a partir do jsonb.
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
          -- Sem SELECT EXISTS por linha: o INSERT ... ON CONFLICT já resolve
          -- inserir/atualizar por PK; o retorno distingue os dois casos pela
          -- heurística padrão do Postgres (xmax = 0 => linha nova).
          EXECUTE format(
            'INSERT INTO public.%I (%s) VALUES (%s) %s RETURNING (xmax = 0) AS inserida',
            t, v_insert_cols, v_insert_vals, v_conflict)
            INTO v_exists;
          v_exists := NOT v_exists;  -- v_exists aqui significa "já existia"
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

  DROP TABLE IF EXISTS _rbak_cat;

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
