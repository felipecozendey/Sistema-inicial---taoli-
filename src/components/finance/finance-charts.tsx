import { useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import { formatCurrency } from '@/lib/finance-utils'
import type { Transaction, PaymentMethod, BankAccount, Investment } from '@/stores/useFinanceStore'

// Paleta de apresentação dos gráficos de pizza (cor por índice, não dado do usuário)
const PIE_COLORS = [
  'var(--brand-red)',
  'hsl(var(--accent))',
  'var(--brand-purple)',
  'var(--brand-blue)',
  'var(--brand-amber)',
  'var(--brand-green)',
  'color-mix(in srgb, var(--brand-red) 80%, white)',
  'color-mix(in srgb, var(--brand-blue) 70%, var(--brand-green))',
  'color-mix(in srgb, var(--brand-green) 65%, white)',
  'color-mix(in srgb, var(--brand-purple) 60%, var(--brand-blue))',
  'color-mix(in srgb, var(--brand-purple) 80%, var(--brand-blue))',
  'hsl(var(--foreground))',
]

interface ChartProps {
  transactions: Transaction[]
  startDate: string
  endDate: string
  investments?: Investment[]
}

export function IncomeExpenseChart({
  transactions,
  startDate,
  endDate,
  investments = [],
}: ChartProps) {
  const data = useMemo(() => {
    const start = new Date(startDate + 'T00:00:00')
    const end = new Date(endDate + 'T00:00:00')
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return []

    const sameMonth =
      start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()
    const points: {
      key: string
      label: string
      Receitas: number
      Despesas: number
      Investimentos: number
    }[] = []

    if (sameMonth) {
      const cur = new Date(start)
      while (cur <= end) {
        const key = cur.toISOString().split('T')[0]
        points.push({
          key,
          label: String(cur.getDate()),
          Receitas: 0,
          Despesas: 0,
          Investimentos: 0,
        })
        cur.setDate(cur.getDate() + 1)
      }
    } else {
      const cur = new Date(start.getFullYear(), start.getMonth(), 1)
      while (cur <= end) {
        const key = `${cur.getFullYear()}-${cur.getMonth()}`
        points.push({
          key,
          label: cur.toLocaleDateString('pt-BR', { month: 'short' }),
          Receitas: 0,
          Despesas: 0,
          Investimentos: 0,
        })
        cur.setMonth(cur.getMonth() + 1)
      }
    }

    transactions.forEach((t) => {
      const d = new Date(t.date + 'T00:00:00')
      if (isNaN(d.getTime())) return
      const key = sameMonth ? d.toISOString().split('T')[0] : `${d.getFullYear()}-${d.getMonth()}`
      const pt = points.find((p) => p.key === key)
      if (pt) {
        if (t.type === 'income') pt.Receitas += t.amount
        else pt.Despesas += t.amount
      }
    })

    // Adiciona aportes de investimentos na curva
    investments.forEach((inv) => {
      const d = new Date(inv.date + 'T00:00:00')
      if (isNaN(d.getTime())) return
      const key = sameMonth ? d.toISOString().split('T')[0] : `${d.getFullYear()}-${d.getMonth()}`
      const pt = points.find((p) => p.key === key)
      if (pt) {
        pt.Investimentos += inv.investedAmount
      }
    })

    return points
  }, [transactions, startDate, endDate, investments])

  return (
    <div className="h-64">
      <ChartContainer config={{}} className="h-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--brand-green)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--brand-green)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--brand-red)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--brand-red)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradInvest" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--brand-blue)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--brand-blue)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={60}
              tickFormatter={(v) => `R$${v}`}
            />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
              formatter={(v: number) => formatCurrency(v)}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area
              type="monotone"
              dataKey="Receitas"
              stroke="var(--brand-green)"
              strokeWidth={2}
              fill="url(#gradIncome)"
            />
            <Area
              type="monotone"
              dataKey="Despesas"
              stroke="var(--brand-red)"
              strokeWidth={2}
              fill="url(#gradExpense)"
            />
            <Area
              type="monotone"
              dataKey="Investimentos"
              name="Aportes Investimentos"
              stroke="var(--brand-blue)"
              strokeWidth={2}
              fill="url(#gradInvest)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  )
}

export function ExpenseDistributionChart({ transactions }: { transactions: Transaction[] }) {
  const data = useMemo(() => {
    const byCat: Record<string, number> = {}
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        byCat[t.category] = (byCat[t.category] || 0) + t.amount
      })
    return Object.entries(byCat).map(([name, value]) => ({ name, value }))
  }, [transactions])

  if (data.length === 0) {
    return (
      <p className="text-sm font-bold text-muted-foreground text-center py-8">
        Sem despesas no período
      </p>
    )
  }

  return (
    <div className="h-64">
      <ChartContainer config={{}} className="h-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={(e: any) => e.name}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
          </PieChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  )
}

export function IncomeDistributionChart({ transactions }: { transactions: Transaction[] }) {
  const data = useMemo(() => {
    const byCat: Record<string, number> = {}
    transactions
      .filter((t) => t.type === 'income')
      .forEach((t) => {
        byCat[t.category] = (byCat[t.category] || 0) + t.amount
      })
    return Object.entries(byCat).map(([name, value]) => ({ name, value }))
  }, [transactions])

  if (data.length === 0) {
    return (
      <p className="text-sm font-bold text-muted-foreground text-center py-8">
        Sem receitas no período
      </p>
    )
  }

  return (
    <div className="h-64">
      <ChartContainer config={{}} className="h-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={(e: any) => e.name}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
          </PieChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  )
}

/**
 * Gráfico de Despesas por Método de Pagamento (Cartão, Pix, Dinheiro, etc.)
 */
export function ExpensesByPaymentMethodChart({
  transactions,
  paymentMethods,
}: {
  transactions: Transaction[]
  paymentMethods: PaymentMethod[]
}) {
  const data = useMemo(() => {
    const byPm: Record<string, number> = {}
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const pm = paymentMethods.find((p) => p.id === t.paymentMethodId)
        const name = pm ? pm.name : 'Outros / Não informado'
        byPm[name] = (byPm[name] || 0) + t.amount
      })
    return Object.entries(byPm)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [transactions, paymentMethods])

  if (data.length === 0) {
    return (
      <p className="text-sm font-bold text-muted-foreground text-center py-8">
        Sem dados de métodos de pagamento no período
      </p>
    )
  }

  return (
    <div className="h-64">
      <ChartContainer config={{}} className="h-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical">
            <XAxis
              type="number"
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `R$${v}`}
            />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={100}
            />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
              formatter={(v: number) => formatCurrency(v)}
            />
            <Bar
              dataKey="value"
              name="Total Gasto"
              fill="var(--brand-blue)"
              radius={[0, 8, 8, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  )
}
