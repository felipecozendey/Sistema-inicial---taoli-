import { useMemo } from 'react'
import { Task, Habit } from '@/stores/useAppStore'
import { DailyFocusStats, FocusHistoryMap } from '@/components/focus-radar/focus-radar-provider'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import { CircularProgress } from '@/components/ui/circular-progress'
import { isHabitScheduledOn } from '@/lib/habit-utils'
import { CheckCircle2, Flame, Radio } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SmartChartsProps {
  tasks: Task[]
  habits: Habit[]
  focusHistory: FocusHistoryMap
  todayStats?: DailyFocusStats
  todayStr: string
}

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

type TrendPoint = { day: string; value: number; date: string }

/* ============================================================
   Card unificado por setor (glass-card hero da Dashboard): anel de
   progresso + hoje vs média + mini gráfico de 7 dias.
   Cores via TOKENS (nunca hex): a série do gráfico usa
   var(--chart-1..3) e o anel usa var(--brand-*) — valores CSS
   completos definidos na D1 e que mudam com o tema.
   ============================================================ */

// Classes de texto/fundo por setor — o tema define o valor real
// (claro/escuro/tema alternativo) via tokens hsl(var(--x)).
const sectorTextClass = {
  tasks: 'text-secondary',
  habits: 'text-accent-foreground',
  focus: 'text-primary',
} as const

const sectorBadgeClass = {
  tasks: 'bg-secondary/15 text-secondary',
  habits: 'bg-accent/20 text-accent-foreground',
  focus: 'bg-primary/15 text-primary',
} as const

interface SectorCardProps {
  title: string
  icon: React.ReactNode
  sector: keyof typeof sectorTextClass
  /** Valor CSS completo (var(--brand-*)) para o stroke do anel. */
  brandVar: string
  ring: { value: number; centerLabel: React.ReactNode }
  today: React.ReactNode
  avg: number
  avgUnit: string
  motivational: string
  chart: React.ReactNode
}

function SectorCard({
  title,
  icon,
  sector,
  brandVar,
  ring,
  today,
  avg,
  avgUnit,
  motivational,
  chart,
}: SectorCardProps) {
  return (
    <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-3">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <h3
          className={cn(
            'text-sm font-extrabold flex items-center gap-1.5',
            sectorTextClass[sector],
          )}
        >
          {icon}
          {title}
        </h3>
        <span
          className={cn(
            'text-[10px] font-extrabold px-2 py-0.5 rounded-full',
            sectorBadgeClass[sector],
          )}
        >
          Hoje
        </span>
      </div>

      {/* Anel de progresso compacto + comparativo hoje vs média.
          Trilho do anel usa text-muted; o arco de progresso recebe
          a cor da marca via token (var(--brand-*)) no prop color. */}
      <div className="flex items-center gap-4">
        <CircularProgress value={ring.value} size={100} strokeWidth={10} color={brandVar}>
          {ring.centerLabel}
        </CircularProgress>
        <div className="min-w-0 space-y-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-xl font-black text-foreground">{today}</span>
            <span className="text-[11px] font-bold text-muted-foreground">
              vs {avg} {avgUnit} média/dia
            </span>
          </div>
          <div className="text-[11px] font-semibold text-muted-foreground">{motivational}</div>
        </div>
      </div>

      {/* Mini gráfico de 7 dias embutido no rodapé */}
      <div className="h-[100px] w-full pt-1">{chart}</div>
    </div>
  )
}

/* Tooltip padrão dos mini gráficos (data + valor) — fundo popover
   opaco legível nos dois temas, valor colorido pela marca do setor
   (token CSS passado no color). */
function MiniTooltip({
  active,
  payload,
  label,
  points,
  color,
  renderValue,
}: {
  active?: boolean
  payload?: readonly unknown[]
  label?: string | number
  points: TrendPoint[]
  color: string
  renderValue: (v: number) => string
}) {
  if (!active || !payload || !payload.length) return null
  const item = points.find((d) => d.day === label)
  return (
    <div className="bg-popover border text-popover-foreground rounded-2xl p-2.5 shadow-md text-xs space-y-0.5">
      <div className="font-extrabold text-foreground">{item?.date}</div>
      <div className="text-muted-foreground font-semibold">
        <strong style={{ color }} className="font-black">
          {renderValue(Number((payload[0] as { value?: unknown })?.value ?? 0))}
        </strong>
      </div>
    </div>
  )
}

/* Eixos padrão dos mini gráficos: ticks e grid via tokens, legíveis
   no claro e no escuro (o main.css também força fill/stroke por CSS). */
const axisTickProps = {
  tick: { fontSize: 10, fill: 'hsl(var(--muted-foreground))' } as const,
  axisLine: false,
  tickLine: false,
}

export function SmartCharts({
  tasks,
  habits,
  focusHistory,
  todayStats,
  todayStr,
}: SmartChartsProps) {
  // 1. Mini gráfico de tarefas concluídas nos últimos 7 dias
  const completedTasksTrend = useMemo(() => {
    const list: TrendPoint[] = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const value = tasks.filter((t) => t.completed && t.dueDate === dateStr).length
      list.push({ day: DAY_LABELS[d.getDay()], value, date: dateStr })
    }
    return list
  }, [tasks])

  // 2. Mini gráfico de hábitos feitos por dia na semana (NOVO)
  const habitsTrend = useMemo(() => {
    const list: TrendPoint[] = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const value = habits.filter((h) => h.completions.includes(dateStr)).length
      list.push({ day: DAY_LABELS[d.getDay()], value, date: dateStr })
    }
    return list
  }, [habits])

  // 3. Mini gráfico de minutos de foco por dia na semana
  const focusTrend = useMemo(() => {
    const list: TrendPoint[] = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      let value = focusHistory[dateStr]?.focusMinutes || 0
      if (dateStr === todayStr && todayStats && todayStats.date === todayStr) {
        value = Math.max(value, todayStats.focusMinutes)
      }
      list.push({ day: DAY_LABELS[d.getDay()], value, date: dateStr })
    }
    return list
  }, [focusHistory, todayStats, todayStr])

  // 4. Comparativo "Hoje vs Média dos últimos 7 dias"
  const comparison = useMemo(() => {
    // Tarefas hoje
    const todayTasks = tasks.filter((t) => t.dueDate === todayStr && t.completed).length

    // Média de tarefas dos últimos 7 dias anteriores
    let pastTasksSum = 0
    const today = new Date()
    for (let i = 1; i <= 7; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      pastTasksSum += tasks.filter((t) => t.completed && t.dueDate === dateStr).length
    }
    const avgTasks = Math.round((pastTasksSum / 7) * 10) / 10

    // Hábitos hoje
    const todayHabits = habits.filter((h) => h.completions.includes(todayStr)).length
    let pastHabitsSum = 0
    for (let i = 1; i <= 7; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      pastHabitsSum += habits.filter((h) => h.completions.includes(dateStr)).length
    }
    const avgHabits = Math.round((pastHabitsSum / 7) * 10) / 10

    // Foco hoje
    let todayFocusMin = todayStats?.focusMinutes || 0
    let pastFocusSum = 0
    for (let i = 1; i <= 7; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      pastFocusSum += focusHistory[dateStr]?.focusMinutes || 0
    }
    const avgFocusMin = Math.round((pastFocusSum / 7) * 10) / 10

    return {
      tasks: { today: todayTasks, avg: avgTasks },
      habits: { today: todayHabits, avg: avgHabits },
      focus: { today: todayFocusMin, avg: avgFocusMin },
    }
  }, [tasks, habits, focusHistory, todayStats, todayStr])

  // % de tarefas/hábitos do dia (mesmos cálculos exibidos antes em Dashboard)
  const todayTasksTotal = tasks.filter((t) => t.dueDate === todayStr).length
  const taskPercent =
    todayTasksTotal === 0 ? 0 : Math.round((comparison.tasks.today / todayTasksTotal) * 100)
  // Hábitos agendados para hoje — mesma regra de getTodayHabits (habit-utils)
  const habitEligibleToday = habits.filter((h) => isHabitScheduledOn(h, new Date())).length
  const habitPercent =
    habitEligibleToday === 0 ? 0 : Math.round((comparison.habits.today / habitEligibleToday) * 100)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* ── Card 1: TAREFAS ─────────────────────────────── */}
      <SectorCard
        title="Tarefas"
        sector="tasks"
        icon={<CheckCircle2 className="w-4 h-4" />}
        brandVar="var(--brand-blue)"
        ring={{
          value: taskPercent,
          centerLabel: (
            <>
              <span className="text-xl font-extrabold tracking-tighter">{taskPercent}%</span>
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">
                {comparison.tasks.today}/{todayTasksTotal}
              </span>
            </>
          ),
        }}
        today={`${comparison.tasks.today}`}
        avg={comparison.tasks.avg}
        avgUnit=""
        motivational={
          comparison.tasks.today >= comparison.tasks.avg
            ? '✨ Acima da sua média recente!'
            : 'Mantenha o foco para bater sua média.'
        }
        chart={
          <ChartContainer config={{}} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={completedTasksTrend}
                margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="taskAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" {...axisTickProps} />
                <YAxis {...axisTickProps} width={30} allowDecimals={false} />
                <Tooltip
                  content={(props) => (
                    <MiniTooltip
                      {...props}
                      points={completedTasksTrend}
                      color="var(--chart-2)"
                      renderValue={(v) => `Tarefas concluídas: ${v}`}
                    />
                  )}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--chart-2)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#taskAreaGrad)"
                  dot={{ fill: 'var(--chart-2)', r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        }
      />

      {/* ── Card 2: HÁBITOS ─────────────────────────────── */}
      <SectorCard
        title="Hábitos"
        sector="habits"
        icon={<Flame className="w-4 h-4" />}
        brandVar="var(--brand-amber)"
        ring={{
          value: habitPercent,
          centerLabel: (
            <>
              <span className="text-xl font-extrabold tracking-tighter">{habitPercent}%</span>
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">
                {comparison.habits.today}/{habitEligibleToday}
              </span>
            </>
          ),
        }}
        today={`${comparison.habits.today}`}
        avg={comparison.habits.avg}
        avgUnit=""
        motivational={
          comparison.habits.today >= comparison.habits.avg
            ? '🔥 Excelente consistência de hábitos!'
            : 'Ainda dá tempo de marcar seus hábitos hoje.'
        }
        chart={
          <ChartContainer config={{}} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={habitsTrend} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="habitAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" {...axisTickProps} />
                <YAxis {...axisTickProps} width={30} allowDecimals={false} />
                <Tooltip
                  content={(props) => (
                    <MiniTooltip
                      {...props}
                      points={habitsTrend}
                      color="var(--chart-3)"
                      renderValue={(v) => `Hábitos feitos: ${v}`}
                    />
                  )}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--chart-3)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#habitAreaGrad)"
                  dot={{ fill: 'var(--chart-3)', r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        }
      />

      {/* ── Card 3: FOCO ────────────────────────────────── */}
      <SectorCard
        title="Foco"
        sector="focus"
        icon={<Radio className="w-4 h-4" />}
        brandVar="var(--brand-green)"
        ring={{
          // Sem meta diária de foco configurável hoje: o anel mostra o
          // total de minutos de hoje como número grande no centro.
          value: 0,
          centerLabel: (
            <>
              <span className="text-xl font-extrabold tracking-tighter text-primary">
                {comparison.focus.today}
              </span>
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">
                min hoje
              </span>
            </>
          ),
        }}
        today={`${comparison.focus.today} min`}
        avg={comparison.focus.avg}
        avgUnit="m"
        motivational={
          comparison.focus.today >= comparison.focus.avg && comparison.focus.today > 0
            ? '⚡ Superou seu ritmo médio de foco!'
            : 'Abra um timer de foco e acelere.'
        }
        chart={
          <ChartContainer config={{}} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={focusTrend} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="day" {...axisTickProps} />
                <YAxis {...axisTickProps} width={30} tickFormatter={(v) => `${v}m`} />
                <Tooltip
                  content={(props) => (
                    <MiniTooltip
                      {...props}
                      points={focusTrend}
                      color="var(--chart-1)"
                      renderValue={(v) => `Foco total: ${v} min`}
                    />
                  )}
                />
                <Bar dataKey="value" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        }
      />
    </div>
  )
}
