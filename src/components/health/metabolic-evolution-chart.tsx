import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { MetabolicLog } from '@/stores/useAppStore'

const chartConfig = {
  tmb: { label: 'TMB (kcal)', color: 'var(--brand-blue)' },
  venta: { label: 'VENTA (kcal)', color: 'var(--brand-green)' },
} satisfies ChartConfig

function safeFormatChartDate(dateStr: string): string {
  try {
    const d = new Date(dateStr.includes('T') ? dateStr : dateStr + 'T00:00:00')
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  } catch {
    return dateStr
  }
}

export function MetabolicEvolutionChart({ logs }: { logs: MetabolicLog[] }) {
  const chartData = useMemo(
    () =>
      (logs || [])
        .filter((log) => log && log.date)
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((log) => ({
          date: safeFormatChartDate(log.date),
          tmb: log.tmb ?? 0,
          venta: log.ventaTarget ?? 0,
        })),
    [logs],
  )

  if (chartData.length === 0) {
    return (
      <div className="bg-card border-2 border-dashed border-border rounded-2xl p-8 text-center space-y-2">
        <span className="text-3xl block">📊</span>
        <p className="text-sm font-bold text-muted-foreground">
          Nenhuma avaliação ainda. Registre sua primeira medida!
        </p>
      </div>
    )
  }

  return (
    <div className="bg-card border-2 border-b-4 border-border rounded-2xl p-4">
      <p className="text-sm font-extrabold mb-3">📈 Evolução Metabólica</p>
      <ChartContainer config={chartConfig} className="w-full h-[280px]">
        <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 8, left: -8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line dataKey="tmb" stroke="var(--color-tmb)" strokeWidth={2} dot={{ r: 3 }} name="TMB" />
          <Line
            dataKey="venta"
            stroke="var(--color-venta)"
            strokeWidth={2}
            dot={{ r: 3 }}
            name="VENTA"
          />
        </LineChart>
      </ChartContainer>
      <div className="flex justify-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[var(--brand-blue)]" />
          <span className="text-[10px] font-bold">TMB</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[var(--brand-green)]" />
          <span className="text-[10px] font-bold">VENTA</span>
        </div>
      </div>
    </div>
  )
}
