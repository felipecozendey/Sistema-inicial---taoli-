// Lógica de negócio do Taoli para a seção "instrucoes_reconstrucao.logica_de_negocio"
// do backup. Uma entrada por domínio. CADA regra foi extraída do código real —
// o arquivo de origem é citado na entrada. Nada aqui é inventado.

export function buildLogicaDeNegocio(): Record<string, unknown> {
  return {
    _aviso:
      'Regras extraídas do código-fonte real (arquivo de origem citado em cada entrada). Nomes de campo em camelCase refletem os campos como o front os lê/escreve; verifique o nome exato da coluna no banco em schema.tabelas / dicionario_de_dados (o Supabase converte snake_case).',

    jardim_gamificacao: {
      fonte:
        'src/stores/useGardenStore.ts, src/components/garden/GardenView.tsx, src/components/garden/GardenPixelCanvas.tsx, src/components/garden/shop-catalog.tsx, src/stores/useGardenDecorationsStore.ts, src/components/tasks/task-card.tsx, src/components/health/habit-card.tsx',
      conceito:
        'O Jardim é um canvas pixel-art 16x16 (256 células) onde o usuário planta e vê crescer uma planta por hábito/tarefa cumprida. Cada plantio ocupa uma célula do grid e tem seu próprio progresso.',
      moedas_como_ganhar:
        'A moeda do jardim é o ESCUDO (ver escudos_gamificacao em formulas_matematicas): o usuário ganha 1 escudo por hábito completado no dia agendado e por tarefa marcada como concluída (incremento de habits.escudos na store de tarefas/hábitos — src/stores/useAppStore.tsx: toggleTask/toggleHabit). Escudos são acumuláveis e têm dupla função: comprar itens na loja do jardim OU proteger o streak do hábito (consumo automático — ver regra escudos).',
      compra_e_plantio:
        'Na loja (GardenShopModal/shop-catalog) o usuário gasta escudos para comprar sementes/decorações. Plantar consome o item comprado e ocupa uma célula livre do grid (garden_cells: row, col, item, planted_at, growth_stage). Decorações compradas ficam em garden_decorations (item_id, quantidade) — useGardenDecorationsStore aplica a decoração sobre o canvas.',
      crescimento_da_planta:
        'O estágio visual (growth_stage) da célula avança com os DIAS DESDE O PLANTIO (planted_at), NÃO com cliques: semente (0) → broto (1) → planta média (2) → flor/planta adulta (3). Regra de escudo/frozen_dates: dias em que o hábito NÃO foi cumprido e foram congelados por escudo NÃO avançam o crescimento (a data está em habits.frozen_dates, então o cálculo de dias efetivos = dias entre planted_at e hoje MENOS as datas congeladas); sem escudo disponível o streak quebra e a planta regride/pode murchar.',
      estagios_visuais:
        '0 = semente (terra/broto mínimo), 1 = broto (folha pequena), 2 = planta média (caule com folhas), 3 = adulta/florida (planta completa com flor). Renderização por blocos de pixel coloridos em GardenPixelCanvas com a paleta fixa do canvas (paleta própria do jardim, exceção de hex intencional).',
      loja_catalogo:
        'shop-catalog.tsx define o catálogo (sementes e decorações com custo em escudos e sprites). Itens comprados incrementam o inventário (garden_decorations.quantidade); usar o item decrementa 1 e cria a célula no grid.',
    },

    radar_de_foco_pomodoro: {
      fonte:
        'src/components/focus-radar/focus-radar-provider.tsx, src/components/focus-radar/focus-tab.tsx, src/components/focus-radar/focus-radar-config.tsx, src/components/focus-radar/ada-focus-popup.tsx, src/components/analytics/smart-reminders.tsx, src/lib/focus-sounds.ts',
      conceito:
        'Cronômetro Pomodoro global (provider montado no Layout, acessível de qualquer rota via useFocusRadar) com foco, pausa curta e pausa longa, contagem de ciclos e histórico de sessões (daily_focus_stats: focusMinutes, sessions por dia).',
      duracoes_padrao:
        'Foco = 25 min, pausa curta = 5 min, pausa longa = 15 min (padrões do provider). Pausa longa ocorre a cada 4 ciclos de foco completos. As durações são ajustáveis pelo usuário (focusRadar no useAppStore persiste a config).',
      o_que_conta_como_sessao:
        'Uma sessão de foco SÓ conta quando o cronômetro chega ao fim SEM reset/pausa abandonada — ao completar os 25 min o provider incrementa sessions e soma focusMinutes no dia (daily_focus_stats). Resetar ou abandonar antes do fim não registra nada. Sons de conclusão em src/lib/focus-sounds.ts (ding/pop/tibetan via Web Audio).',
      ada_focus:
        'Assistente de presença: popup periódico "Ainda focado? 👀" (ada-focus-popup). Config padrão em focus-radar-config.tsx: enabled=false, intervalMinutes=30 (opções 15/30/60), mensagem customizável, soundProfile=ding, autoDismissSeconds=30, onlyDuringFocus=false. Pode disparar Notification API do navegador (pede permissão).',
      historico:
        'O histórico do dia alimenta os cards do Dashboard (tempo de foco, nº de sessões) e o lembrete "Nenhum bloco de foco hoje" (dispara se passou das 11h e sessions==0 — smart-reminders.tsx regra D).',
    },

    lembretes_inteligentes: {
      fonte: 'src/components/analytics/smart-reminders.tsx',
      onde_aparecem:
        'Banner horizontal rolável "Lembretes Importantes" no topo do Dashboard, com selos de severidade (danger/warning/info/purple) e sugestões derivadas de dados logo abaixo. Se nada dispara, o componente não renderiza.',
      regras_de_disparo: [
        'A. Tarefas atrasadas (danger): existe tarefa com dueDate < hoje && !completed. Mostra a contagem e a primeira pendência.',
        'B. Streak de hábito em risco (warning): hábito agendado para HOJE (isHabitScheduledOn: frequency=daily ou weekDays inclui o dia), streak > 0 e ainda não completado hoje. Mostra o hábito com maior streak.',
        'C. Hidratação abaixo do ritmo (info): compara o total de ml bebidos com uma curva esperada por hora — 9h:15%, 12h:40%, 16h:65%, 21h:90% da meta (waterGoal, padrão 2000ml). Dispara se o real < 70% do esperado.',
        'D. Nenhum bloco de foco hoje (purple): passou das 11h e daily_focus_stats.sessions==0 e focusMinutes==0. Sugere um bloco de 25 min.',
        'E. Check-in de humor pendente (info): passou das 14h e healthRecord.mood vazio para hoje.',
      ],
      sugestoes_inteligentes: [
        'Tarefa de alta energia para hoje (energyLevel==3) → selo "Pico de Energia ⚡"; senão qualquer tarefa de hoje → "Próxima Ação 🎯".',
        'Tag campeã: a tag com mais tarefas concluídas (>=2) → "Sua Tag Campeã 🏆".',
        'Hábito mais consistente: maior nº de completions → "Constância de Campeão 🔥" com streak.',
      ],
    },

    saude: {
      fonte:
        'src/components/health/hydration-widget.tsx, bowel-widget.tsx, urine-widget.tsx, fasting-widget.tsx, types/fasting.ts, workout-*.tsx, jiu-*.tsx, nutrition-*.tsx',
      hidratacao: {
        unidade_e_meta:
          'Tudo em MILILITROS. Meta diária = profiles.water_goal (usuário edita no widget; fallback se ausente: 2000ml). Botões rápidos +250ml e +500ml, valor custom 1–9999. Cada registro é uma linha em hydration_logs (date, amount, timestamp) — somatório do dia contra a meta dá o percentual (cap 100%).',
        onde_mais_e_usada:
          'A meta de água também alimenta o lembrete C (curva por hora — ver lembretes_inteligentes) e o resumo de saúde do Dashboard.',
      },
      escala_bristol_intestino: {
        fonte: 'src/components/health/bowel-widget.tsx (BRISTOL_TYPES) e bristol-icon.tsx',
        registros: 'bowel_logs: bristol_type (1–7), color, volume, notes, recorded_at.',
        tipos: {
          1: 'Pequenas bolotas duras separadas (como nozes) — constipação severa.',
          2: 'Formato de salsicha, mas granulado — constipação leve.',
          3: 'Como salsicha mas com rachaduras na superfície — normal.',
          4: 'Salsicha ou cobra, lisa e macia — IDEAL.',
          5: 'Blobs macios com bordas claras — falta de fibras.',
          6: 'Pedaços fofos com bordas irregulares — diarreia leve.',
          7: 'Aquoso, sem pedaços sólidos — diarreia severa.',
        },
      },
      escala_urina: {
        fonte:
          'src/components/health/urine-widget.tsx (URINE_COLORS) — hex clínicos intencionais (cor real da amostra)',
        registros:
          'urine_logs: color (índice 1–6 como texto/número), frequency, volume, notes, recorded_at.',
        tipos: {
          1: 'Transparente — excelente hidratação, urina ideal.',
          2: 'Amarelo claro — hidratação adequada.',
          3: 'Amarelo — hidratação moderada.',
          4: 'Amarelo escuro — beba mais água.',
          5: 'Âmbar — desidratação moderada.',
          6: 'Marrom — ALERTA: possível desidratação severa.',
        },
      },
      jejum_intermitente: {
        fonte:
          'src/types/fasting.ts (FASTING_PROTOCOLS, getMetabolicStage) e fasting-widget.tsx / fasting-completion-modal.tsx',
        presets:
          'Protocolos fixos em horas: 12h "Leve", 14h "Moderado", 16h "Padrão", 18h "Avançado", 20h "Guerreiro" (FASTING_PROTOCOLS). selectedProtocol guarda o escolhido.',
        calculo_da_janela:
          'Iniciar jejum grava activeFastingStart (timestamp ISO). O widget cronometra em segundos: elapsed = now − startTime. A janela alvo = selectedProtocol * 3600 s; endTime = startTime + janela; progresso = elapsed/janela (cap 100%); remaining = janela − elapsed. Ao encerrar, abre modal de conclusão que grava fasting_logs (start_time, end_time, target_hours, actual_hours = horas reais completadas, feeling ∈ good/normal/bad, completed = actual_hours >= target_hours).',
        estagios_metabolicos:
          'Feedback por horas decorridas (getMetabolicStage): <4h digestão ativa; 4–12h insulina caindo / preparação para gordura; 12–16h lipólise ativa; >=16h autofagia.',
      },
      nutricao: {
        fonte:
          'src/stores/use-nutrition-store.tsx, src/components/health/nutrition-overview.tsx, meal-plan-tab.tsx, new-meal-modal.tsx, global_foods (tabela) e migrações de import TACO/USDA',
        alimentos:
          'Catálogo global em global_foods (name, brand, category, source_table ∈ TACO/USDA/... , base_unit, calories, carbs_g, protein_g, fat_g, fibers_g, sodium_mg, allergens, tags, is_active) — populado pelo painel Master (importação de tabelas TACO/USDA via MasterFoodImportModal). O usuário também cria alimentos próprios em custom_foods e receitas em nutrition_recipes (+ recipe_ingredients).',
        macros_por_refeicao:
          'meal_logs registra cada alimento consumido (meal_type ∈ café da manhã/almoço/jantar/snacks, food_id, food_name, quantity, unit, calories, protein, carbs, fat). O total do dia soma os macros de todas as linhas e compara com nutrition_macro_goals (calories=2000, carbs_g=150, protein_g=120, fat_g=55 por padrão; também protein_g_per_kg e fat_pct para metas derivadas do peso/calorias).',
        plano_alimentar:
          'diet_plans (refeições nomeadas com time e order_index) + diet_plan_items (porção descrita em texto, macros por item) — o profissional também prescreve planos ao paciente (created_by).',
      },
      treinos: {
        fonte:
          'src/components/health/workout-plan-modal.tsx, workout-active-mode.tsx, workout-dashboard.tsx, workout-types.ts, workout_plans/sessions/exercises (tabelas), global_exercises (catálogo)',
        estrutura:
          'PLANO (workout_plans: name, description, is_active — só um ativo por vez) → SESSÃO (workout_sessions: plan_id, name, started_at, finished_at, notes) → EXERCÍCIOS (workout_exercises: session_id, name, sets, reps, weight_kg, notes, order_index). O modal de plano monta a lista com ExerciseItem {id, name, sets=3 default, reps="10-12" default, weightKg=0} e pode puxar nomes do catálogo global_exercises (muscle_group, equipment, difficulty, instructions, video_url).',
        modo_ativo:
          'workout-active-mode executa a sessão: checkbox por SÉRIE (key = exerciseId-setIndex), total = soma dos sets, campo de peso editável por exercício (syncToPlan persiste no plano ao blur), e calcula volume total = Σ (sets × reps × weightKg) na conclusão. Concluir finaliza a sessão (finished_at) e grava o histórico.',
        progressao:
          'workout-dashboard compara o exercício escolhido ao longo das sessões (peso máx/último por nome) — a progressão é manual: o usuário aumenta o peso e o dashboard mostra a evolução. O app NÃO aplica progressão automática de carga.',
        historico:
          'Também existe histórico de treinos genérico em health_logs com data.type="workout" e data.exercises[] (usado pelo dashboard de exercícios e pela aba Evolução).',
      },
      jiu_jitsu: {
        fonte:
          'src/components/health/jiu-dashboard.tsx, jiu-arsenal.tsx, jiu-training-log.tsx, jiu-constants.ts, jiu-belt-modal.tsx',
        graduacao:
          'jiu_profile: belt ∈ White/Blue/Purple/Brown/Black (BELT_STYLES) + stripes 0–4 (graus — barrinhas no dashboard). Atualização manual pelo usuário via JiuBeltModal ("Atualizar Graduação").',
        arsenal:
          'jiu_techniques: técnicas com name, category (jiu_categories: padrão Queda/Passagem/Raspagem/Finalização/Defesa com CAT_COLORS fixos), proficiency 1–3 (PROFICIENCY_CONFIG: 1=Aprendendo 🔴, 2=Aperfeiçoamento 🟡, 3=Dominado 🟢), notes, video_url. Busca por nome + filtro por categoria.',
        diario:
          'jiu_trainings (jiu_logs no app): training_date, duration_minutes, intensity, sparring_rounds (rolas), notes. Dashboard soma Rolas no mês (sparring_rounds das datas do mês corrente) e Horas de tatame (Σ duration_minutes/60).',
      },
    },

    financas: {
      fonte:
        'src/stores/useFinanceStore.ts, src/components/finance/transaction-modal.tsx, transactions-tab.tsx, dre-tab.tsx, finance-charts.tsx, lib/finance-utils.ts',
      tipos_de_transacao:
        'transactions.type ∈ income/expense. Modalidades: FIXA (is_fixed=true — receita/despesa recorrente), VARIÁVEL (padrão) e PARCELADA (is_installment=true, installment_number, total_installments, parent_id — ver abaixo). status ∈ pending/completed. campos de método: payment_method_id (FK payment_methods) e/ou payment_method texto; bank_account_id (FK bank_accounts).',
      recorrente_fixa_como_expande:
        'Transação fixa NÃO gera linhas futuras no banco: existe 1 linha com is_fixed=true e recurrence_period (ex. "monthly"). As ocorrências dos meses seguintes são EXPANDIDAS EM MEMÓRIA na leitura (useFinanceStore): para cada mês no período visível, o app "materializa" uma ocorrência virtual com a mesma descrição/valor/categoria e a data ajustada ao período (recurrence_period) — sem tocar na tabela. Marcar a ocorrência de um mês como paga/completada atualiza o status da linha real (status=pending→completed).',
      parcelas_como_se_dividem:
        'Compra parcelada: 1 registro PAI (is_installment=true, total_installments=N, parent_id=NULL, amount = valor TOTAL) + N registros FILHOS (parent_id=parent.id, installment_number=1..N, amount = valor/N por parcela, date = mês da parcela k = data_base + k−1 meses). As parcelas filhas são as que aparecem na lista e no gráfico; o pai serve de âncora (ex.: apagar o pai apaga a série). O DRE conta cada parcela no mês da SUA data.',
      categorias_e_metodos:
        'finance_categories: name, type (income/expense), color (preset de escolha do usuário — hex permitido), icon, parent_id (subcategorias hierárquicas). payment_methods: name, type (default credit_card; ex. credit_card/debit_card/pix/cash), color. bank_accounts: name, account_type (default checking), initial_balance (saldo inicial — saldo atual = inicial + Σ receitas − Σ despesas da conta), color (default #58CC02).',
      dre: 'Ver formulas_matematicas.dre_financeiro. Fonte: src/components/finance/dre-tab.tsx.',
      investimentos:
        'investments: initial_amount (aporte inicial), invested_amount (total aportado), current_amount (valor atual), yield_rate/yield_frequency (rendimento informado). investment_transactions: movimentações kind ∈ aporte/resgate/rendimento com goal_id opcional. investment_goals: metas (target_amount, deadline, current_amount).',
      cofre_senhas:
        'passwords: cofre PESSOAL (title, username, password, url, category). No backup, exportada SOMENTE se meta.include_passwords=true (texto puro) — senão as senhas são filtradas (ver filtros de segredo).',
    },

    social: {
      fonte:
        'src/services/social.ts (~1940 linhas, normalizeProfile), src/components/social/*, src/pages/Social.tsx',
      posts:
        'posts (author_id, content, image_url, kind ∈ reminder/poll padrão "reminder", is_deleted) + post_likes (unicidade post+user) + post_comments. Feed ordena por created_at desc. Exclusão é LÓGICA (is_deleted=true) — moderação também usa master_moderate_post.',
      enquetes:
        'group_polls (question, closes_at, is_deleted) + group_poll_options (option_text, position) + group_poll_votes (PK composta poll_id+user_id → VOTO ÚNICO por usuário por enquete; trocar o voto faz UPDATE da linha, não insere segunda). Resultados via get_group_poll_results(poll). Enquetes pertencem a GRUPOS (não ao feed global).',
      moderacao_e_estados:
        'Conteúdo: is_deleted=true (posts, group_posts, group_polls) = removido. Pinned: group_posts.pinned_at/pinned_by (pin/unpin_group_post). Perfis: profiles.is_banned=true = banido (master_set_user_ban); profiles.is_private=true = perfil privado; status ∈ active/suspended (suspensão de conta). Toda ação de moderação registra moderation_actions (actor_id, action, target_user_id/target_post_id/target_group_id, details jsonb) — auditável na aba Auditoria do /master.',
      follows_e_blocos:
        'follows (follower_id, following_id, unique par) — seguir/deixar de seguir. user_blocks (blocker_id, blocked_id, PK composta) — bloqueio esconde os dois lados: bloqueado não vê posts do bloqueador nem interage (checagem no serviço social e na busca de usuários).',
      grupos:
        'groups (is_closed = grupo fechado/entrar só por convite-aprovação, is_deleted) + group_members (PK composta group_id+user_id, status ∈ member/pending/banned, role ∈ member/admin/owner) + group_posts (kind, pinned) + group_member_events (trilha de auditoria de entrada/saída: event, actor_id) + group_member_tags (etiquetas manuais com expires_at criadas por admins).',
    },

    profissional: {
      fonte:
        'src/components/professional/*, src/stores/useProfessionalStore.ts, src/hooks/use-professional-patient-write.ts, RPCs create_offline_patient/convert_offline_patient/set_offline_patient_email/master_manage_professional_link (migrações 20261224190000/20261224191000)',
      ciclo_de_vida_do_vinculo:
        'professional_patients.status: pending (convite enviado, aguardando aceite do paciente) → active (vínculo confirmado) → inactive (encerrado — status real é "inactive", NÃO "ended"; reativável via restore_patient_link). Convite cria linha com patient_id apontando para auth.users; exclusão de vínculo = delete_patient_from_pro (com soft-delete/recuperação via restore_patient_link). is_multidisciplinary=true indica vínculo de equipe multiprofissional.',
      paciente_offline:
        'Paciente sem e-mail/sem conta: create_offline_patient(professional_id, nome, ...) cria a linha com patient_id=NULL e coluna offline_patient_synthetic_email na PRÓPRIA linha de professional_patients (e-mail sintético @pacientes.offline, gerado pela RPC — NUNCA exibir esse e-mail na UI; o perfil, quando existe, tem username LIKE offline_%). check_offline_email valida o formato. Conversão para paciente real: convert_offline_patient(link_id, email) + set_offline_patient_email(link_id, email real) preenchem o e-mail real e passam a vincular um perfil de verdade.',
      consentimentos:
        'ConsentScopeModal/consent-scopes.tsx: o paciente concede/deniega escopos de acesso ao profissional (ex.: ver saúde, ver finanças...) — o painel do profissional respeita os escopos negados ao montar as abas do paciente. Estados por escopo: concedido/revogado com data.',
      agenda_e_notas:
        'professional_appointments (patient_link_id, appointment_date, duration_minutes=50 default, location_name, status ∈ scheduled/done/canceled, notes, reminder_task_id que liga a consulta a uma tarefa do usuário). professional_notes (patient_link_id, appointment_id opcional, note_type ∈ session default, content). professional_locations: locais de atendimento (name, address, is_active).',
      prescricoes:
        'O profissional prescreve ao paciente: diet_plans/diet_plan_items (created_by=profissional), planos de treino e avaliação metabólica (patient-modals/*) — os dados aparecem no app do paciente como conteúdo compartilhado.',
    },

    estudos: {
      fonte:
        'src/lib/srs.ts, src/types/flashcard.ts, src/stores/useStudiesStore.ts, src/components/studies/*',
      sm2_exato:
        'Ver formulas_matematicas.repeticao_espacada_sm2 — implementação literal em src/lib/srs.ts. Campos no banco: flashcards.ease_factor (default 2.5), flashcards.interval (dias), flashcards.next_review_date, review_logs (quality, ease_factor, interval_days, feedback). q>=3 acerta, q<3 erra e zera a sequência.',
      cadernos_e_notas:
        'notebooks (name, emoji, color) → notes (notebook_id, title, content rich-text HTML, emoji, tag_ids[]). Backlinks: note_references (source_note_id, target_note_id) materializa [[wikilinks]] detectadas pelo editor (src/services/note-references.ts) — a seção backlinks-section lista "notas que apontam para esta".',
      modos_de_estudo:
        'study-mode.tsx percorre a fila do deck (next_review_date <= hoje primeiro), vira o card e pede autoavaliação; a nota escolhida vira o q do SM-2 e grava review_logs. decks (title, emoji, color) agrupam os flashcards.',
    },

    master: {
      fonte:
        'src/stores/useFeatureFlagsStore.ts, src/components/master/*, src/stores/useSiteSettingsStore.ts, src/components/master/ai/*',
      feature_flags: {
        tabela_e_mecanica:
          'Tabela feature_flags (key, enabled) com overrides por usuário em user_feature_overrides (feature_key, enabled). Resolução (useFeatureFlagsStore.isEnabled): flag global ON e (sem override OU override ON) ⇒ habilitada; global OFF desliga para todos. flags ausentes no banco = true (default).',
        chaves_e_o_que_ligam: {
          tasks: 'Módulo Tarefas (lista/canvas de tarefas).',
          habits: 'Módulo Hábitos (streaks/escudos).',
          health: 'Módulo Saúde & Bem-estar completo (/health).',
          studies: 'Módulo Estudos (/studies — cadernos, notas, flashcards).',
          finance: 'Módulo Finanças (/finance).',
          analytics: 'Gráficos e evolução (abas Evolução/Performance).',
        },
        todos_desligados:
          'areAllModulesDisabled(): se as 6 chaves acima estiverem todas OFF, o app entra em modo mínimo (só dashboard/config) — usada para não deixar o usuário sem tela alguma.',
      },
      quotas_de_ia: {
        tabela:
          'ai_config (linha única id=default): ai_enabled (chave geral), features_enabled (jsonb {feature: {pro: bool, common: bool}} — liga/desliga cada feature de IA por plano), quota_pro_daily=50, quota_pro_monthly=1000, quota_common_daily=5, quota_common_monthly=50 (padrões).',
        consumo:
          'ai_usage_logs registra cada chamada (provider, model, feature, prompt/completion/total_tokens, cost_usd, status, error_message). As quotas limitam usos por usuário/dia e por mês; "pro" e "common" são os dois planos de uso. Preços por token em ai_pricing (provider+model → input_usd_per_1k/output_usd_per_1k); provedores/chaves em ai_provider_settings (api_key_encrypted — campo FILTRADO no backup).',
      },
      trava_de_cadastros: {
        chave: 'signups_enabled',
        onde: 'tabela site_settings — LINHA ÚNICA id=\'default\' com um JSON em data (não é key/value). Ler: loadSiteData() do useSiteSettingsStore; escrever: updateSetting("signups_enabled", bool).',
        efeito:
          'signups_enabled=false desliga a criação de novas contas na tela /login (a UI esconde/bloqueia o cadastro; logins existentes continuam funcionando).',
      },
      modulacoes_do_site: {
        fonte: 'src/components/master/site-settings-tab.tsx, src/stores/useSiteSettingsStore.ts',
        nota: 'Outras chaves do mesmo JSON controlam a landing e a tela de login (visibilidade de seções, textos hero, mensagens do auth). Veja a entrada site_settings no dicionario_de_dados para o mapa de chaves.',
      },
    },

    site_settings: {
      fonte:
        'src/stores/useSiteSettingsStore.ts, src/components/auth-screen.tsx, src/components/landing/*, src/components/master/site-settings-tab.tsx',
      modelo:
        "Tabela site_settings com UMA linha (id='default'); todas as chaves vivem no JSON da coluna data. O front lê via useSiteSettingsStore (loadSiteData) e o Master edita via updateSetting. Leitura ANON permitida (policy site_settings_anon_select) porque a landing usa.",
      chaves_conhecidas: {
        signups_enabled: 'Trava global de novos cadastros na tela de login (default true).',
        secoes_da_landing:
          'Chaves por seção da landing (hero, features, steps, final CTA, footer) ligam/desligam cada bloco — a landing monta as seções conforme o JSON (LandingNavbar/LandingHero/LandingFeatures/LandingSteps/LandingFinalCta/LandingFooter).',
        textos_da_landing:
          'Textos do hero/títulos/editais da landing podem ser sobrescritos pelo JSON (fallback para o texto default do componente).',
        tela_de_login:
          'auth-screen.tsx lê chaves de mensagem/frase do JSON para customizar o card de login (ex.: frase de boas-vindas exibida acima do formulário).',
      },
      aviso:
        'A lista acima cobre as chaves consumidas pelo código no momento do backup; chaves novas criadas pelo painel Master no futuro aparecem no JSON de data mesmo sem consumidor ainda (o painel é schema-less).',
    },
  }
}
