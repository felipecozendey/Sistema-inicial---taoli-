// Prompt pronto para IA da seção "instrucoes_reconstrucao.prompt_pronto_para_ia".
// Texto único em PT-BR, para colar numa IA junto com o JSON do backup.
// Ele REFERENCIA as outras seções do backup em vez de duplicá-las.

export function buildPromptProntoParaIA(): string {
  return [
    'Você deve reconstruir o app Taoli a partir do arquivo de backup JSON anexado a este prompt.',
    '',
    'CONTEXTO: Taoli é um app pessoal mobile-first (SPA) de organização de vida com os módulos Tarefas/Hábitos (com gamificação de Jardim em pixel-art), Estudos (notas + flashcards com repetição espaçada), Finanças (transações, investimentos, DRE, cofre de senhas), Saúde & Bem-estar (hidratação, intestino/urina, jejum, nutrição, treinos, jiu-jitsu, mente, antropometria), Rede Social interna e Painel Profissional (nutricionistas/educadores físicos atendendo pacientes), mais um painel Master de administração. O design segue o estilo Duolingo: botões 3D com borda inferior grossa, cantos bem arredondados, verde #58CC02 como cor principal, fontes Baloo 2 (títulos) e Inter (corpo).',
    '',
    'STACK OBRIGATÓRIA: React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui (Radix), Zustand para estado, Supabase (Postgres com RLS, Auth, Storage) como backend, Recharts para gráficos, date-fns para datas, react-hook-form + zod para formulários. Rotas com react-router (ver a lista completa de rotas e abas em instrucoes_reconstrucao.hierarquia_de_paginas).',
    '',
    'COMO USAR ESTE ARQUIVO (não tente adivinhar nada — está tudo documentado aqui dentro):',
    '1. O ESQUEMA COMPLETO DO BANCO está em `schema`: tabelas com tipos/nullability/defaults/PK/FK/on_delete/CHECKs/índices, enums, views, funções, policies RLS e triggers. Recrie o banco exatamente por ele (ou aplique as migrações do repositório indicado em codigo_fonte).',
    '2. As REGRAS DE NEGÓCIO de cada domínio estão em `logica_de_negocio` (jardim, Radar de Foco, lembretes, saúde, finanças, social, profissional, estudos, master, site_settings) e as FÓRMULAS EXATAS (SM-2, IMC, BMR, escudos, DRE) em `formulas_matematicas`. Siga-as à risca — cada entrada cita o arquivo de origem no código real.',
    '3. O SIGNIFICADO de cada campo e os valores mágicos (status, enums em texto, defaults) estão em `dicionario_de_dados`.',
    '4. OS DADOS REAIS dos usuários estão na seção `dados`: um objeto por tabela, já filtrado de segredos. Importe preservando os UUIDs (upsert ON CONFLICT (id)), tabelas pai antes das filhas, na ordem de `schema.tabelas`. As contagens esperadas por tabela estão em `meta.counts` — verifique após importar (procedimento em `instrucoes_de_restauracao`, passos 9–10).',
    '5. A autenticação é do Supabase Auth: perfis e papéis voltam pelo export (profiles), mas SENHAS DE LOGIN não são exportáveis (hash bcrypt) — cada usuário redefinirá a senha por "Esqueci minha senha".',
    '',
    'COMO ENTREGAR: implemente o front conforme `hierarquia_de_paginas` + `logica_de_negocio` + `formulas_matematicas`, o banco conforme `schema` + migrações do repositório, importe `dados` e valide com `meta.counts`. Ao final, faça o deploy do front (passo 10 de `instrucoes_de_restauracao`) e reporte a verificação de contagens.',
    '',
    'REGRAS FINAIS: mantenha o mesmo modelo de dados (não invente tabelas/colunas novas sem necessidade); preserve os UUIDs; nunca exiba na UI o e-mail sintético de paciente offline (offline_patient_synthetic_email, domínio @pacientes.offline); respeite os filtros de segredo já aplicados (api_key_encrypted e campos afins NÃO estão nos dados); texto e UI em português do Brasil.',
  ].join('\n')
}
