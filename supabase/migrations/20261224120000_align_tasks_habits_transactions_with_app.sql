-- Alinha o schema real ao contrato usado pelas stores do app (useAppStore / useFinanceStore / useStudiesStore).
-- A migração antiga (rebuild_schema_from_empty) criou tasks/habits/transactions num formato que o app não usa.
-- Regra: NENHUMA coluna antiga ou linha é apagada — só adições + backfill.

-- ============ TASKS ============
-- Domínio de priority PRIMEIRO: o CHECK antigo só aceita 'baixa/media/alta' e é
-- validado a cada UPDATE do backfill — sem derrubá-lo primeiro, o backfill viola.
alter table public.tasks drop constraint if exists tasks_priority_check;

alter table public.tasks
  add column if not exists due_date timestamptz,
  add column if not exists scheduled_date timestamptz,
  add column if not exists energy_level integer default 2,
  add column if not exists estimated_time integer default 30,
  add column if not exists subtasks jsonb not null default '[]'::jsonb,
  add column if not exists tag_id uuid,
  add column if not exists created_by uuid;

-- Backfill a partir das colunas legadas (date, priority em pt-BR)
update public.tasks
set due_date = coalesce(due_date, date::timestamp + interval '23 hours 59 minutes 59 seconds')
where due_date is null and date is not null;

update public.tasks
set scheduled_date = coalesce(scheduled_date, date::timestamp)
where scheduled_date is null and date is not null;

update public.tasks
set priority = case priority
  when 'baixa' then 'low'
  when 'media' then 'medium'
  when 'alta' then 'high'
  else priority
end
where priority in ('baixa', 'media', 'alta');

update public.tasks set priority = 'medium' where priority is null;

update public.tasks
set energy_level = case priority when 'high' then 3 when 'low' then 1 else 2 end
where energy_level is null;

-- Com as linhas já backfilladas, aperta o domínio para o do app
alter table public.tasks alter column priority set default 'medium';
alter table public.tasks add constraint tasks_priority_check
  check (priority in ('high', 'medium', 'low'));

-- ============ HABITS ============
alter table public.habits
  add column if not exists title text,
  add column if not exists week_days integer[] not null default '{}'::integer[],
  add column if not exists weekly_goal integer not null default 0,
  add column if not exists target_completions integer,
  add column if not exists tag_id uuid,
  add column if not exists completions text[] not null default '{}'::text[],
  add column if not exists escudos integer not null default 2,
  add column if not exists frozen_dates text[] not null default '{}'::text[],
  add column if not exists created_by uuid;

-- Backfill: name → title, days_of_week → week_days (preserva as linhas [Demo])
update public.habits set title = name where title is null and name is not null;

update public.habits
set week_days = days_of_week
where week_days = '{}'::integer[] and days_of_week is not null and days_of_week <> '{}'::integer[];

-- O app só escreve `title`; `name` fica nullable para não bloquear novos INSERTs
-- (a coluna legada continua existindo com os dados preservados).
alter table public.habits alter column name drop not null;

-- ============ TRANSACTIONS ============
alter table public.transactions
  add column if not exists status text not null default 'pending',
  add column if not exists recurrence_period text,
  add column if not exists parent_id uuid references public.transactions(id) on delete cascade,
  add column if not exists is_installment boolean not null default false,
  add column if not exists installment_number integer,
  add column if not exists total_installments integer,
  add column if not exists payment_method_id uuid,
  add column if not exists bank_account_id uuid;

-- Backfill: coluna legada `installments` (total) → formato parcela do app
update public.transactions
set total_installments = installments,
    installment_number = 1,
    is_installment = true
where installments is not null and installments > 0 and total_installments is null;

-- O app trata description como opcional (interface Description?: string)
alter table public.transactions alter column description drop not null;

-- ============ FINANCE_CATEGORIES (pai hierárquico usado pelo useFinanceStore) ============
alter table public.finance_categories add column if not exists parent_id uuid
  references public.finance_categories(id) on delete set null;

-- ============ REVIEW_LOGS (Estudos: feedback do SRS) ============
alter table public.review_logs add column if not exists feedback text;
-- O app insere id/user_id/flashcard_id/feedback/reviewed_at, sem `quality`
alter table public.review_logs alter column quality set default 0;

-- ============ TABELAS FINANCEIRAS AUSENTES (contrato do useFinanceStore) ============
create table if not exists public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  account_type text not null default 'checking',
  initial_balance numeric not null default 0,
  color text not null default '#58CC02',
  created_at timestamptz not null default now()
);

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null default 'credit_card',
  color text not null default '#1CB0F6',
  created_at timestamptz not null default now()
);

create table if not exists public.passwords (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  username text not null default '',
  password text not null default '',
  url text,
  category text not null default 'geral',
  created_at timestamptz not null default now()
);

alter table public.bank_accounts enable row level security;
alter table public.payment_methods enable row level security;
alter table public.passwords enable row level security;

drop policy if exists "bank_accounts_owner_all" on public.bank_accounts;
create policy "bank_accounts_owner_all" on public.bank_accounts
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "payment_methods_owner_all" on public.payment_methods;
create policy "payment_methods_owner_all" on public.payment_methods
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "passwords_owner_all" on public.passwords;
create policy "passwords_owner_all" on public.passwords
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============ TABELAS DE INVESTIMENTOS AUSENTES (contrato do useFinanceStore) ============
create table if not exists public.investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null default 'other',
  initial_amount numeric not null default 0,
  invested_amount numeric not null default 0,
  current_amount numeric not null default 0,
  yield_rate numeric,
  yield_frequency text,
  date date not null default CURRENT_DATE,
  bank_account_id uuid,
  goal_id uuid,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.investment_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric not null default 0,
  initial_amount numeric not null default 0,
  current_amount numeric not null default 0,
  deadline date,
  created_at timestamptz not null default now()
);

create table if not exists public.investment_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  investment_id uuid references public.investments(id) on delete cascade,
  goal_id uuid references public.investment_goals(id) on delete set null,
  kind text not null,
  amount numeric not null default 0,
  date date not null default CURRENT_DATE,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.investments enable row level security;
alter table public.investment_goals enable row level security;
alter table public.investment_transactions enable row level security;

drop policy if exists "investments_owner_all" on public.investments;
create policy "investments_owner_all" on public.investments
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "investment_goals_owner_all" on public.investment_goals;
create policy "investment_goals_owner_all" on public.investment_goals
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "investment_transactions_owner_all" on public.investment_transactions;
create policy "investment_transactions_owner_all" on public.investment_transactions
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
