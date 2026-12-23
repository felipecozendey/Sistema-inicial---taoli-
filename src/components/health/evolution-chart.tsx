import { useMemo } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { ChartContainer } from '@/components/ui/chart'

// Cores de apresentação via tokens de tema (Fase D9e) — nenhuma linha de série é
// "dado salvo": tudo deriva de var(--brand-*) / var(--chart-*).
export function EvolutionChart() {
  const bodyMetrics = useAppStore((s) => s.bodyMetrics)
  const patientGoals = useAppStore((s) => s.patientGoals)

  const chartData = useMemo(() => {
    return [...bodyMetrics]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((m) => {
        let dateLabel = '—'
        if (m.date) {
          const raw = m.date.includes('T') ? m.date : `${m.date}T00:00:00`
          const parsed = new Date(raw)
          if (!isNaN(parsed.getTime())) {
            dateLabel = parsed.toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
            })
          }
        }
        return {
          date: dateLabel,
          weight: m.weight,
          height: m.height,
          leanMass: m.leanMass,
          fatMass:
            m.fatMass ??
            (m.weight && m.bodyFatPercentage
              ? Math.round(m.weight * (m.bodyFatPercentage / 100) * 10) / 10
              : undefined),
        }
      })
  }, [bodyMetrics])

  if (chartData.length === 0) {
    return (
      <div className="bg-card border-2 border-b-4 border-border rounded-3xl p-6 shadow-sm">
        <h3 className="text-lg font-extrabold mb-4">Evolução Corporal</h3>
        <div className="bg-muted/30 border-2 border-dashed border-border rounded-2xl p-8 text-center space-y-2">
          <span className="text-3xl block">📈</span>
          <p className="text-sm font-bold text-muted-foreground">
            Nenhuma avaliação ainda. Registre sua primeira medida!
          </p>
        </div>
      </div>
    )
  }

  const targetFatMass =
    patientGoals.targetWeight && patientGoals.targetBodyFat
      ? Math.round(patientGoals.targetWeight * (patientGoals.targetBodyFat / 100) * 10) / 10
      : 0

  return (
    <div className="bg-card border-2 border-b-4 border-border rounded-3xl p-6 shadow-sm">
      <h3 className="text-lg font-extrabold mb-4">Evolução Corporal</h3>
      <div className="h-64">
        <ChartContainer
          config={{
            weight: { label: 'Peso (kg)', color: 'var(--brand-blue)' },
            height: { label: 'Altura (cm)', color: 'var(--brand-purple)' },
            leanMass: { label: 'Massa Magra (kg)', color: 'var(--brand-green)' },
            fatMass: { label: 'Massa Gorda (kg)', color: 'hsl(var(--accent))' },
          }}
          className="h-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand-blue)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--brand-blue)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="heightGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand-purple)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--brand-purple)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="leanGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand-green)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--brand-green)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fatGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={38}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={38}
              />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
              />
              {patientGoals.targetWeight > 0 && (
                <ReferenceLine
                  yAxisId="left"
                  y={patientGoals.targetWeight}
                  stroke="var(--brand-blue)"
                  strokeDasharray="5 5"
                  label={{ value: 'Meta', fontSize: 10, fill: 'var(--brand-blue)' }}
                />
              )}
              {patientGoals.targetLeanMass > 0 && (
                <ReferenceLine
                  yAxisId="left"
                  y={patientGoals.targetLeanMass}
                  stroke="var(--brand-green)"
                  strokeDasharray="5 5"
                  label={{ value: 'Meta', fontSize: 10, fill: 'var(--brand-green)' }}
                />
              )}
              {targetFatMass > 0 && (
                <ReferenceLine
                  yAxisId="left"
                  y={targetFatMass}
                  stroke="hsl(var(--accent))"
                  strokeDasharray="5 5"
                  label={{ value: 'Meta', fontSize: 10, fill: 'hsl(var(--accent))' }}
                />
              )}
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="weight"
                name="Peso (kg)"
                stroke="var(--brand-blue)"
                strokeWidth={3}
                fill="url(#weightGradient)"
                dot={{ fill: 'var(--brand-blue)', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="height"
                name="Altura (cm)"
                stroke="var(--brand-purple)"
                strokeWidth={2}
                fill="url(#heightGradient)"
                dot={{ fill: 'var(--brand-purple)', r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="leanMass"
                name="Massa Magra (kg)"
                stroke="var(--brand-green)"
                strokeWidth={3}
                fill="url(#leanGradient)"
                dot={{ fill: 'var(--brand-green)', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="fatMass"
                name="Massa Gorda (kg)"
                stroke="hsl(var(--accent))"
                strokeWidth={3}
                fill="url(#fatGradient)"
                dot={{ fill: 'hsl(var(--accent))', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  )
}
