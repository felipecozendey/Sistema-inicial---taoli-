// Dicionário de dados do Taoli para a seção "instrucoes_reconstrucao.dicionario_de_dados"
// do backup. Cada entrada foi cruzada com o schema REAL do banco (colunas, defaults,
// constraints) e com os types do código. Fonte do campo citada quando vem do front.

export function buildDicionarioDeDados(): Record<string, unknown> {
  return {
    _formato:
      'Uma entrada por tabela central: proposito + campos_nao_obvios (só o que não se explica sozinho) + valores_possiveis (status/valores mágicos). Tipos abreviados: uuid, text, numeric, int, bool, jsonb, timestamptz. Colunas universais omitidas: id (uuid PK), user_id (uuid FK→auth.users, dono da linha), created_at/updated_at (timestamptz).',
    _rls: 'TODAS as tabelas de usuário têm RLS "dono vê só as suas" (user_id = auth.uid()). Exceções: site_settings (leitura anônima para a landing, escrita só master), global_foods/global_exercises/jiu_categories/ai_config/ai_pricing (leitura para todos autenticados, escrita só master), public_profiles (view de perfis públicos respeitando is_private/is_banned), feature_flags/user_feature_overrides (leitura p/ todos, escrita master).',

    profiles: {
      proposito: 'Perfil público e permissões de cada usuário (1:1 com auth.users, id = user id).',
      campos_nao_obvios: {
        username:
          'único (profiles_username_key), gerado automaticamente a partir do e-mail/nome pela trigger fn_ensure_profile_identity/handle_new_user (fn_generate_unique_username garante unicidade). Perfil offline: username LIKE offline_%.',
        display_name:
          'Nome de exibição (pode diferir do name legado); fallback fn_derive_display_name.',
        role: "Papel do usuário: 'user' (padrão) | 'master' (dono do sistema — is_master() confere).",
        is_admin:
          'Admin do sistema (legado — no app atual o poder de /master vem de role=is_master, mas a coluna permanece).',
        is_professional: 'Se true, destrava o painel /professional (ProfessionalRouteGuard).',
        status: "'active' | 'suspended' — suspensão de conta (SuspendedScreen).",
        is_banned: 'Banimento da rede social (master_set_user_ban): não aparece em buscas/feed.',
        is_private: 'Perfil privado: public_profiles/visualização pública respeitam.',
        avatar_url_e_banner_url:
          'URLs do Supabase Storage (o backup guarda só a URL, não o arquivo).',
        motivational_phrase: 'Frase exibida no perfil público.',
      },
    },

    professional_patients: {
      proposito:
        'Vínculo profissional↔paciente (a "ficha" que abre o acesso do pro aos dados do paciente).',
      campos_nao_obvios: {
        professional_id: 'FK→auth.users do profissional.',
        patient_id:
          'FK→auth.users do paciente. NULL = PACIENTE OFFLINE (sem conta) — nesse caso o e-mail sintético fica em offline_patient_synthetic_email NA PRÓPRIA LINHA (nunca exibir na UI; conversão via convert_offline_patient/set_offline_patient_email).',
        status:
          "'pending' (convite aguardando aceite) | 'active' (vínculo ativo) | 'inactive' (encerrado — NÃO existe \"ended\"; restaurável via restore_patient_link).",
        is_multidisciplinary: 'Vínculo de equipe multiprofissional (não é 1:1 com um pro só).',
        dados_cadastrais:
          'patient_name, patient_email, patient_phone, patient_birth_date — cadastro do paciente offline (para pacientes com conta, vêm do profile).',
        unique: 'professional_patients_professional_id_patient_id_key (par profissional+paciente).',
      },
    },

    professional_appointments: {
      proposito: 'Agenda de consultas do profissional com um paciente vinculado.',
      campos_nao_obvios: {
        patient_link_id:
          'FK→professional_patients (a consulta é sempre sobre um VÍNCULO, não sobre um user direto).',
        professional_id: 'FK→auth.users do profissional dono da agenda.',
        status: "'scheduled' (padrão) | 'done' | 'canceled'.",
        duration_minutes: 'Padrão 50.',
        location_name:
          'Nome do local (texto livre; os locais cadastrados vivem em professional_locations).',
        reminder_task_id:
          'Tarefa criada no app do profissional para lembrar da consulta (integração agenda↔tarefas).',
        title: 'Título/assunto da consulta (ex.: "Sessão de retorno").',
      },
    },

    tasks: {
      proposito:
        'Tarefas e itens de rotina do usuário (o "type" distingue tarefa simples de rotina).',
      campos_nao_obvios: {
        type: "'task' (padrão) | outros tipos usados pela UI de rotina — filtra a lista.",
        completed: 'bool — conclusão; ao marcar dispara gamificação (escudos/moedas no jardim).',
        date_e_time: 'Dia alvo (date) e horário (texto HH:mm).',
        due_date_e_scheduled_date:
          'Prazo real (timestamptz) usado pelos lembretes inteligentes; scheduled_date = quando agendou.',
        days_of_week:
          'array int 0–6 (domingo=0) — para itens que repetem em dias específicos da semana.',
        frequency_e_recurrence:
          "Texto de recorrência ('daily' | 'weekly' | ...) — expansão visual em memória, sem linhas futuras no banco.",
        sistema_de_tags:
          'tags (array text, legado), tag_ids (array uuid, novo) e tag_id (atalho de tag única) — etiquetas do usuário.',
        priority: "'low' | 'medium' (padrão) | 'high'.",
        energy_level:
          'int 1–3 (1 baixa, 2 média, 3 alta energia; default 2) — usado pela sugestão "Pico de Energia" dos lembretes.',
        estimated_time: 'Minutos estimados (padrão 30).',
        subtasks: 'jsonb array de sub-itens {title, completed}.',
      },
    },

    habits: {
      proposito: 'Hábitos com streak, escudos (moeda/gamificação) e datas congeladas.',
      campos_nao_obvios: {
        frequency: "'daily' | 'weekly' — regra de agendamento (com week_days/weekly_goal).",
        week_days: 'array int 0–6 — dias da semana em que o hábito conta (legado em days_of_week).',
        weekly_goal: 'int — nº de vezes por semana (modo meta semanal; default 0).',
        target_completions: 'Meta de conclusões (quando usada).',
        completions:
          'array de datas ISO (texto) em que o hábito foi cumprido — o streak deriva daqui (isHabitScheduledOn/isHabitCompletedOn em src/lib/habit-utils.ts).',
        escudos:
          'int, DEFAULT 2 — a MOEDA do app: ganha 1 por dia agendado cumprido; gasta na loja do Jardim; consumida automaticamente para congelar (proteger) o streak.',
        frozen_dates:
          'array de datas ISO (texto) — dias faltados que foram "congelados" por escudo: contam para o streak como cumpridos e NÃO fazem a planta do jardim regredir.',
        reminder_time: 'Texto HH:mm para lembrete.',
        title_e_name: 'Nome (title é o campo novo; name legado) e icon = emoji (default ✅).',
      },
    },

    transactions: {
      proposito: 'Receitas e despesas (fixas, variáveis e parceladas) das Finanças.',
      campos_nao_obvios: {
        type: "'income' | 'expense'.",
        status:
          "'pending' (default) | 'completed' — ocorrência de fixa paga ou não (a linha real guarda o status; ocorrências futuras são virtuais).",
        fixa_recorrente:
          'is_fixed (bool) + recurrence_period (texto, ex. monthly): 1 linha no banco; os períodos futuros são EXPANDIDOS EM MEMÓRIA pelo useFinanceStore (nada é inserido).',
        parcelamento:
          'is_installment (bool) + installment_number + total_installments + parent_id (FK→transactions): pai (parent_id NULL, amount = valor TOTAL) + N filhas (installment_number 1..N, amount = total/N, date = data_base + k−1 meses). As filhas é que aparecem e entram no DRE.',
        metodos_de_pagamento:
          'payment_method (texto legado) e payment_method_id (FK→payment_methods, novo).',
        contas: 'bank_account_id (novo) e account_id (legado) — conta bancária debitada/creditada.',
        category_e_subcategory:
          'Texto livre (as categorias estruturadas com cor/ícone vivem em finance_categories).',
        installments:
          'int legado — nº de parcelas no formato antigo (antes de parent_id/is_installment).',
        is_recurring: 'Flag legada de recorrência (substituída por is_fixed+recurrence_period).',
        amount_date_description: 'amount (numeric), date (date, default hoje), description, notes.',
      },
    },

    bank_accounts: {
      proposito: 'Contas bancárias/carteiras do usuário (origem do dinheiro das transações).',
      campos_nao_obvios: {
        account_type: "Tipo da conta (padrão 'checking'; ex.: checking/savings/cash/wallet).",
        initial_balance:
          'Saldo INICIAL — saldo atual = initial_balance + Σ transações da conta (receitas − despesas).',
        color:
          'Cor do cartão, preset escolhido pelo usuário (default #58CC02 — hex é dado salvo, não migrar).',
      },
    },

    investments: {
      proposito: 'Investimentos do usuário (movimentações em investment_transactions).',
      campos_nao_obvios: {
        type: "Classe do ativo (padrão 'other'; ex.: stocks/fixed_income/crypto/fund/other).",
        valores:
          'initial_amount (aporte inicial) / invested_amount (total aportado) / current_amount (valor ATUAL informado) — rendimento = current_amount − invested_amount.',
        yield_rate_e_yield_frequency: 'Taxa de rendimento informada e periodicidade.',
        bank_account_id_e_goal_id: 'Conta de origem e meta (investment_goals) ligada.',
      },
    },

    body_metrics: {
      proposito: 'Antropometria e composição corporal ao longo do tempo (1 linha por medição).',
      campos_nao_obvios: {
        weight_kg_e_height_cm: 'Peso e altura — alimentam IMC, TMB e gráficos de evolução.',
        composicao:
          'body_fat_pct, muscle_mass_kg, bone_mass_kg, body_water_pct, visceral_fat, metabolic_age, basal_metabolism_kcal — saída da balança bioimpedância (digitados ou importados no modal de antropometria).',
        perimetros_cm:
          'waist_cm, chest_cm, hip_cm, abdomen_cm, arm_cm, forearm_cm, thigh_cm, calf_cm, neck_cm, shoulder_cm, glutes_cm — RCQ = waist/hip; gráficos e Raio-X corporal.',
        recorded_at: 'Momento da medição (o histórico usa essa data, não created_at).',
      },
    },

    meal_logs: {
      proposito: 'Diário alimentar: cada alimento/porção consumida numa refeição.',
      campos_nao_obvios: {
        meal_type: "'café da manhã' | 'almoço' | 'jantar' | 'snacks' (rótulos em PT no banco).",
        food_id: 'FK opcional para foods/custom_foods (alimento livre: só food_name + macros).',
        porcao:
          'food_name, quantity (default 1), unit (default g) — macros da linha = macros do alimento escalados pela quantidade.',
        macros:
          'calories/protein/carbs/fat JÁ ESCALADOS pela porção — o total do dia é a soma destes (compara com nutrition_macro_goals).',
        logged_at: 'Momento do consumo.',
      },
    },

    fasting_logs: {
      proposito: 'Histórico de jejuns intermitentes concluídos/encerrados.',
      campos_nao_obvios: {
        start_time_e_end_time: 'Início e fim reais (end_time NULL = jejum em andamento).',
        target_hours:
          'Janela do protocolo em horas (12/14/16/18/20 — FASTING_PROTOCOLS em src/types/fasting.ts).',
        actual_hours: 'Horas reais completadas (decimal).',
        feeling: "'good' | 'ok' (default) | 'bad' — como o usuário se sentiu.",
        completed: 'bool — actual_hours >= target_hours.',
      },
    },

    workout_plans: {
      proposito: 'Planos de treino (template).',
      campos_nao_obvios: {
        is_active:
          'Plano corrente do usuário (default false; o dashboard de treinos e o modo ativo partem do ativo).',
        name_e_description: 'Nome e descrição do plano.',
      },
    },

    workout_sessions: {
      proposito: 'Uma execução de treino (instância de um plano, ou treino avulso).',
      campos_nao_obvios: {
        plan_id: 'FK→workout_plans (NULL = treino avulso sem plano).',
        started_at_e_finished_at:
          'Início e fim; finished_at NULL = sessão em andamento (modo ativo).',
        name: 'Nome da sessão (ex.: o nome do plano + data, ou "Treino A").',
      },
    },

    workout_exercises: {
      proposito: 'Exercícios de uma sessão (séries/reps/carga executadas).',
      campos_nao_obvios: {
        session_id: 'FK→workout_sessions.',
        sets_e_reps:
          'Séries e repetições (reps é int no banco; a UI aceita faixas "10-12" — o banco guarda o alvo numérico).',
        weight_kg: 'Carga usada (0 = peso do corpo).',
        order_index: 'Ordem do exercício na sessão.',
      },
    },

    decks: {
      proposito: 'Baralhos de flashcards de Estudos.',
      campos_nao_obvios: {
        title_emoji_color:
          'title, emoji (default 📚) e color (preset do usuário, default #1CB0F6 — dado salvo).',
        sem_user_id:
          'Nesta migração decks NÃO tem user_id — RLS de insert; os flashcards referenciam deck_id. Cuidado ao importar: crie os decks antes dos flashcards.',
      },
    },

    flashcards: {
      proposito: 'Cartas de repetição espaçada (SM-2) dentro de um deck.',
      campos_nao_obvios: {
        deck_id_e_note_id: 'FK→decks; note_id FK opcional→notes (carta gerada de uma nota).',
        front_e_back: 'Frente e verso (texto).',
        ease_factor: 'real, DEFAULT 2.5 — fator de facilidade SM-2 (mínimo 1.3).',
        interval: 'int, DEFAULT 0 — intervalo atual em DIAS.',
        next_review_date:
          'timestamptz, DEFAULT now() — quando a carta volta à fila (índice idx_flashcards_next_review).',
        repetitions_e_lapses:
          'Contadores de acertos seguidos/esquecimentos mantidos no fluxo SM-2 do app.',
      },
    },

    review_logs: {
      proposito: 'Log de cada revisão de flashcard (fonte das estatísticas de estudo).',
      campos_nao_obvios: {
        flashcard_id: 'FK→flashcards.',
        quality: 'int 0–5, default 0 — nota da autoavaliação (q do SM-2; q<3 = errou).',
        ease_factor_e_interval_days: 'Snapshot do estado APÓS a revisão.',
        feedback: 'Rótulo do botão escolhido (again/hard/good/easy).',
      },
    },

    posts: {
      proposito: 'Posts do feed social global.',
      campos_nao_obvios: {
        author_id: 'FK→profiles (não auth.users).',
        kind: "'reminder' (default) | 'poll' — tipo do post.",
        content_e_image_url: 'Texto e imagem opcional (URL do Storage).',
        is_deleted:
          'Exclusão LÓGICA (true = removido, inclusive por moderação master_moderate_post).',
      },
    },

    groups: {
      proposito: 'Grupos da rede social.',
      campos_nao_obvios: {
        is_closed:
          'true = grupo fechado (entrar só com aprovação do admin — pedido fica em group_members.status=pending).',
        is_deleted: 'Exclusão lógica (master_delete_group).',
        cover_url: 'Imagem de capa (URL do Storage).',
        created_by: 'FK→profiles do criador.',
      },
    },

    group_members: {
      proposito: 'Membros e papéis de cada grupo.',
      campos_nao_obvios: {
        pk_composta: '(group_id, user_id) — PK dupla, sem id próprio.',
        status:
          "'member' (default) | 'pending' (aguardando aprovação em grupo fechado) | 'banned'.",
        role: "'member' (default) | 'admin' | 'owner'.",
      },
    },

    site_settings: {
      proposito:
        "Configurações globais do site/landing/login — UMA linha (id='default') com tudo no JSON da coluna data.",
      campos_nao_obvios: {
        id: "Sempre 'default' (não é key/value: o JSON em data carrega todas as chaves).",
        data: 'JSON com: signups_enabled (trava de cadastros na tela /login), chaves de visibilidade das seções da landing (hero/features/steps/CTA final/footer), textos customizáveis do hero/login e afins — o painel Master (Site & Login) escreve aqui e a landing/auth-screen leem no carregamento (useSiteSettingsStore.loadSiteData).',
        updated_by: 'FK→auth.users do master que editou por último.',
      },
    },

    ai_provider_settings: {
      proposito: 'Provedores de IA configuráveis (OpenAI, Anthropic, Google...) com chaves de API.',
      campos_nao_obvios: {
        provider: 'Identificador (unique com default_model: ai_provider_settings_provider_key).',
        api_key_encrypted:
          'Chave de API CRIPTOGRAFADA — campo FILTRADO no backup (nunca sai no JSON; reconfigurar no painel Master após restaurar).',
        base_url_default_model_enabled:
          'Endpoint alternativo, modelo padrão e liga/desliga do provedor (default false).',
      },
    },

    ai_usage_logs: {
      proposito: 'Telemetria de uso de IA (base das quotas e do custo).',
      campos_nao_obvios: {
        provider_model_feature: 'Qual provedor, modelo e feature do app gerou a chamada.',
        tokens_e_custo:
          'prompt_tokens, completion_tokens, total_tokens e cost_usd (calculado com ai_pricing).',
        status_e_error_message: 'Sucesso/falha da chamada.',
      },
    },
  }
}
