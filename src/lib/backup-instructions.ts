// Conteúdo textual da seção "instrucoes_reconstrucao" do arquivo de backup.
// Texto em PT-BR pensado para outra IA/dev refazer o programa a partir do JSON.
// Fontes: src/App.tsx (rotas), package.json (stack/versões), src/lib/srs.ts (SM-2),
// src/lib/metabolic-utils.ts (BMR/macros), src/lib/anthropometry-utils.ts (IMC),
// src/stores/useAppStore.tsx (escudos), src/components/finance/dre-tab.tsx (DRE),
// e os módulos de lógica de negócio/dicionário importados abaixo (cada entrada
// cita o arquivo de origem da regra).

import { buildLogicaDeNegocio } from '@/lib/backup-business-logic'
import { buildDicionarioDeDados } from '@/lib/backup-data-dictionary'
import { buildPromptProntoParaIA } from '@/lib/backup-ai-prompt'

import { APP_VERSION } from '@/lib/app-version'

export { APP_VERSION }

// Re-exports para consumidores que importam tudo de backup-instructions
// (ex.: src/components/master/MasterBackupTab.tsx).
export { buildLogicaDeNegocio, buildDicionarioDeDados, buildPromptProntoParaIA }

export function buildInstrucoesReconstrucao(repoInfo: string): Record<string, unknown> {
  return {
    proposito:
      'Este arquivo é um backup completo de DADOS do app Taoli, autocontido, para recuperação de desastre ou reconstrução do sistema em outro servidor. Ele NÃO contém o código-fonte: o código vive no repositório Git indicado abaixo.',
    stack_e_versoes: {
      framework:
        'React 19 + Vite 8 (SPA, rotas com react-router-dom 7, code-splitting por rota com React.lazy)',
      linguagem: 'TypeScript',
      estilo: 'Tailwind CSS 3 + kit shadcn/ui (Radix UI por baixo) + tailwindcss-animate',
      estado: 'Zustand 4 (stores por domínio em src/stores/)',
      backend:
        'Supabase (Postgres + RLS + Auth + Storage + Edge Functions), cliente em src/lib/supabase/client.ts',
      graficos: 'Recharts 3',
      datas: 'date-fns 4',
      formularios: 'react-hook-form 7 + zod 4 (@hookform/resolvers)',
      fontes_e_design:
        'Design "Duolingo": botões 3D com border-b-4 (borda inferior escurecida com color-mix(in_srgb,var(--brand-*) 75%,black)), cantos rounded-3xl/rounded-2xl, verde da marca #58CC02, fontes Baloo 2 (títulos) + Inter (corpo). TODAS as cores de apresentação usam tokens CSS --brand-* (nunca hex de marca espalhado pelo código); hex permitido só em paletas escolhidas pelo usuário (tags, contas, decks), conteúdo de notas, logo Google, escalas clínicas (Bristol/urina) e paleta do canvas do Jardim.',
    },
    codigo_fonte: {
      repositorio: repoInfo,
      aviso:
        'O código-fonte completo (React + migrações SQL do Supabase em supabase/migrations/) vive no repositório acima. Este backup contém apenas os dados. Clone o repositório na branch main para obter as migrações na ordem correta.',
    },
    hierarquia_de_paginas: {
      publicas: {
        '/': 'Landing page (hero, features, como funciona, CTA final, footer) — seções ligáveis/desligáveis via site_settings no painel Master.',
        '/login': 'Autenticação: e-mail/senha e Google OAuth, link "esqueci minha senha".',
        '/reset-password': 'Redefinição de senha via token do e-mail.',
      },
      protegidas_requireauth: {
        '/dashboard':
          'Página inicial: saudação, tarefas de hoje, hábitos do dia com streak, resumo de saúde, Radar de Foco (cronômetro Pomodoro com histórico e assistente Ada), lembretes inteligentes e gráficos rápidos; botões de criação unificada e logoff.',
        '/tasks':
          'Performance — abas: Jardim (canvas pixel-art gamificado com moedas/escudos), Tarefas (lista com filtros de tags e prazo), Hábitos (cartões com streak e escudos) e Evolução (gráficos de produtividade/hábitos). Deep link ?tab=.',
        '/studies':
          'Estudos — cadernos, notas interconectadas (backlinks, editor rich-text), decks de flashcards com repetição espaçada (modo de estudo). Controlada por feature flag "studies".',
        '/health':
          'Saúde & Bem-estar — abas Geral (hidratação, excretoras/intestino, sinais vitais), Mente (avaliação diária, diário emocional, eventos, linha do tempo), Nutrição (visão geral, plano alimentar, histórico, alimentos e receitas), Exercícios (treinos ativos, dashboard, planos), Raio-X Corporal (antropometria, avaliação metabólica, composição 4 compartimentos), Jiu-jitsu (dashboard, arsenal de técnicas, diário de treinos), Jejum, Histórico e Configurações de nutrição.',
        '/finance':
          'Finanças — abas Dashboard (resumo do período), Transações (receitas/despesas fixas, variáveis e parceladas), Investimentos (metas, aportes, movimentações), DRE (demonstração de resultado por competência), Senhas (cofre pessoal de senhas) e Config (categorias, métodos de pagamento, contas bancárias).',
        '/social':
          'Rede social interna — Feed (posts, curtidas, comentários, enquetes), Descobrir (busca de usuários, seguir/bloquear), Grupos (criar/entrar, posts e eventos de grupo, moderação para admin) e Perfil (painel do perfil público em /u/:username).',
        '/professional':
          'Painel do profissional de saúde — lista de pacientes, agenda de consultas, notas clínicas, planos dietêticos/treinos/metabólicos prescritos ao paciente, locais de atendimento e grupos profissionais. Guardado por ProfessionalRouteGuard (só is_professional).',
        '/master':
          'Masterização — painel administrativo com abas Visão Geral, Usuários, Cobranças, Features (feature flags), Site & Login (configuração da landing/auth), Sistema (catálogos globais de alimentos/exercícios, task settings), Painel Profissional (vínculos), Social (moderação), IA (config, preços, provedores, quotas) e Auditoria. Guardado por MasterRouteGuard (só role master).',
        '/u/:username':
          'Perfil público de usuário (redirecionamento de /profile para /social?tab=perfil).',
        '/settings':
          'Configurações da conta — perfil, tema claro/escuro, cor da marca, consentimentos de vínculo profissional, privacidade e área de reset da própria conta.',
      },
    },
    formulas_matematicas: {
      repeticao_espacada_sm2:
        'Flashcards (tabelas flashcards e review_logs). Campos: ease_factor, interval_days, repetitions, lapses, due_date. Algoritmo SM-2: qualidade da resposta q ∈ {0..5} (no app: again=0/fácil etc.). Se q < 3: repetitions=0, interval_days=1 (reaprende). Se q >= 3: repetição 1 → interval=1 dia; repetição 2 → interval=6 dias; repetição n>2 → interval=round(interval_days*ease_factor). ease_factor += 0.1 - (5-q)*(0.08 + (5-q)*0.02), limitado a min 1.3. due_date = hoje + interval_days. Cada revisão grava review_logs (card_id, reviewed_at, quality).',
      bmr_mifflin_st_jeor:
        'TMB (taxa metabólica basal) usada pela nutrição e avaliação metabólica (body_metrics/metabolic_logs, campos weight_kg, height_cm, age, gender). Padrão Mifflin-St Jeor: homem TMB = 10*peso_kg + 6.25*altura_cm - 5*idade + 5; mulher TMB = 10*peso_kg + 6.25*altura_cm - 5*idade - 161. O app também suporta Harris-Benedict (1919/1984), Henry (2005), Katch-McArdle (370 + 21.6*massa_magra), Cunningham (500 + 22*massa_magra), Tinsley (22/24.8 * massa_magra + 487/387/373/273), FAO/WHO e EER (2005/2023) — todas implementadas em src/lib/metabolic-utils.ts com arredondamento para inteiro. TDEE = TMB * coeficiente de atividade; macros derivados de metas por percentual de calorias.',
      imc: 'IMC = peso_kg / (altura_m ^ 2), arredondado a 1 decimal (campo weight_kg e height_cm de body_metrics). Classificação: <18.5 Baixo peso; 18.5–24.9 Normal; 25–29.9 Sobrepeso; 30–34.9 Obesidade I; 35–39.9 Obesidade II; >=40 Obesidade III (src/lib/anthropometry-utils.ts). RCQ (relação cintura/quadril) = cintura/quadril, risco elevado se > 0.9 (homem) ou > 0.85 (mulher).',
      escudos_gamificacao:
        'Hábitos (tabela habits, campos escudos, completions, frozenDates, frequency, weekDays, weeklyGoal). Ganho: completar o hábito no dia agendado concede 1 escudo (acumulável, protege o streak). Consumo automático ao carregar o app: para cada hábito, se ontem estava agendado (frequency daily, ou weekDays contém o dia, ou weeklyGoal > 0) e NÃO foi completado e não está em frozenDates e escudos > 0 → escudos -= 1 e a data entra em frozenDates (congela o streak em vez de quebrá-lo).',
      dre_financeiro:
        'DRE por competência mensal (src/components/finance/dre-tab.tsx) sobre a tabela transactions (campos type ∈ income/expense, is_fixed, is_installment, installment_number, total_installments, amount, date, category, subcategory). Receita operacional bruta = receitas fixas + receitas variáveis. Despesas totais = despesas fixas + despesas variáveis + despesas de parcelamento (cada parcela conta no mês da sua data). Resultado operacional = receitas − despesas. Investimentos do período (tabela investments/investment_transactions: invested_amount, current_amount): saída investida = soma(invested_amount); rendimento = soma(current_amount − invested_amount); resultado líquido consolidado = resultado operacional + rendimentos.',
    },
    logica_de_negocio: buildLogicaDeNegocio(),
    dicionario_de_dados: buildDicionarioDeDados(),
    prompt_pronto_para_ia: buildPromptProntoParaIA(),
    instrucoes_de_restauracao: {
      ordem: [
        '1. Criar um projeto Supabase novo (ou usar instância existente) e anotar a URL e a anon key.',
        '2. Clonar o repositório do código-fonte (seção codigo_fonte) — ele contém supabase/migrations/.',
        '3. Aplicar as migrações de supabase/migrations/ em ORDEM DE TIMESTAMP do nome do arquivo (crescente), via supabase db push ou painel SQL. Elas criam todas as tabelas, RLS policies e funções RPC.',
        '4. Configurar as variáveis de ambiente do front: VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (ou SUPABASE_URL/SUPABASE_ANON_KEY conforme o hosting).',
        '5. Reimportar os dados deste JSON: para cada tabela em "dados", fazer INSERT ... ON CONFLICT (id) DO UPDATE (upsert) preservando os UUIDs originais. SEMPRE importar tabelas pai antes das filhas (ex.: profiles antes de tasks/transactions/posts; groups antes de group_members/group_posts; foods antes de meal_logs). Recomendação: seguir a ordem em que as tabelas aparecem em "schema.tabelas", que já lista perfis e catálogos globais primeiro.',
        '6. Recriar os buckets do Storage (ex.: "media") no projeto novo — o backup NÃO inclui arquivos de mídia (fotos de perfil/banners ficam como URL; re-upload manual necessário).',
        '7. Recriar usuários de autenticação: os e-mails e perfis voltam pelo export de profiles, mas as SENHAS DE LOGIN são hash bcrypt do Supabase Auth e NÃO são exportáveis. Cada usuário deve usar "Esqueci minha senha" na tela /login para definir uma nova senha. Perfis/papéis (is_admin, is_professional, role, status) voltam do export.',
        '8. Se "meta.include_passwords" for true, a tabela "passwords" contém senhas de cofre pessoal EM TEXTO PURO — importá-la apenas em ambiente confiável.',
        '9. VERIFICAÇÃO PÓS-IMPORT (obrigatória): para cada tabela T listada em meta.counts, rode SELECT count(*) FROM public.T e compare com o valor em meta.counts[T]. Interpretação de divergências: (a) contagem MENOR → linhas pai rejeitadas por FK ausente: importe as tabelas pai antes das filhas e refaça o insert; (b) contagem MAIOR → duplicatas por upsert mal-feito: trunque a tabela e refaça o import com ON CONFLICT (id) DO UPDATE; (c) contagem ZERO mas meta.counts > 0 → tabela pulada: verifique se a seção "dados".T existe no JSON. Guarde o resultado (tabela → esperado × obtido) como artefato da restauração. Atenção: auth.users e storage.objects NÃO fazem parte de meta.counts — suas contagens vêm de meta.usuarios_auth e meta.storage.',
        '10. DEPLOY DO FRONT: no repositório clonado, rode `npm install` (ou `npm ci`), configure ANTES de compilar as env vars VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (o build do Vite embute os valores no bundle) e rode `npm run build`. Serve a pasta dist/ em qualquer static host com SPA fallback (todas as rotas → /index.html; ex.: rewrite /* → /index.html no Netlify/Vercel, try_files $uri /index.html no nginx). Teste local: `npm run preview`. Se existirem funções na pasta supabase/functions/, faça o deploy delas com `supabase functions deploy` no projeto novo.',
      ],
      aviso_senhas:
        'AVISO: senhas de login são hash bcrypt no Supabase Auth — não exportáveis e não restauráveis. Usuários redefinem via "esqueci minha senha".',
      nota_paciente_offline:
        'Paciente offline = linha em professional_patients com patient_id NULL e offline_patient_synthetic_email na própria linha do vínculo (o e-mail sintético @pacientes.offline é interno e NUNCA deve ser exibido na UI). E-mail real só é preenchido na conversão do paciente via set_offline_patient_email.',
    },
  }
}
