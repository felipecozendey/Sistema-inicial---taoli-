import { useState, useMemo, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import {
  CALC_FORMULA_LABELS,
  PATIENT_PROFILE_LABELS,
  type CalcFormula,
  type PatientProfile,
} from '@/lib/metabolic-math'
import { Flame, User, Calculator, Activity, AlertTriangle } from 'lucide-react'
import { safeFormatDateLong } from '@/lib/date-utils'
import { MetabolicEvolutionChart } from '@/components/health/metabolic-evolution-chart'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { ptBR } from 'date-fns/locale'
import { Calendar as CalendarIcon } from 'lucide-react'

interface Props {
  selectedDate: Date
}

function safeDateStr(date: Date): string {
  const safe = date instanceof Date && !isNaN(date.getTime()) ? date : new Date()
  const y = safe.getFullYear()
  const m = String(safe.getMonth() + 1).padStart(2, '0')
  const d = String(safe.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function MetabolicDashboard({ selectedDate }: Props) {
  const metabolicLogs = useAppStore((s) => s.metabolicLogs)
  const fetchMetabolicLogs = useAppStore((s) => s.fetchMetabolicLogs)
  const bodyMetrics = useAppStore((s) => s.bodyMetrics)
  const [dashboardDate, setDashboardDate] = useState<Date>(selectedDate)

  useEffect(() => {
    fetchMetabolicLogs()
  }, [fetchMetabolicLogs])

  useEffect(() => {
    setDashboardDate(selectedDate)
  }, [selectedDate])

  const selectedDateStr = safeDateStr(dashboardDate)

  const log = useMemo(() => {
    if (!metabolicLogs?.length) {
      return null
    }
    const sorted = [...metabolicLogs].sort((a, b) => b.date.localeCompare(a.date))
    const found = sorted.find((l) => l.date <= selectedDateStr) || sorted[0]
    return found
  }, [metabolicLogs, selectedDateStr])

  const profileLabel = useMemo(() => {
    if (!bodyMetrics?.length) return 'Paciente'
    const sorted = [...bodyMetrics].sort((a, b) => b.date.localeCompare(a.date))
    const p = sorted[0]?.patientProfile as PatientProfile
    return p ? PATIENT_PROFILE_LABELS[p] || 'Paciente' : 'Paciente'
  }, [bodyMetrics])

  const formulaLabel = log?.formula
    ? CALC_FORMULA_LABELS[log.formula as CalcFormula] || log.formula
    : '—'

  const activities = log?.extraActivities || []

  const formattedDate = useMemo(() => {
    return safeFormatDateLong(dashboardDate)
  }, [dashboardDate])

  return (
    <div className="bg-card border-2 border-b-4 border-border rounded-3xl p-6 shadow-sm space-y-4">
      <h3 className="text-lg font-extrabold flex items-center gap-2">
        <Flame className="w-5 h-5 text-[var(--accent)]" /> Metabolismo e Gasto Energético
      </h3>

      <Tabs defaultValue="daily">
        <TabsList className="grid grid-cols-2 w-full rounded-2xl">
          <TabsTrigger value="daily">Avaliação do Dia</TabsTrigger>
          <TabsTrigger value="evolution">Evolução Histórica</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-4 space-y-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start border-2 rounded-2xl font-bold"
              >
                <CalendarIcon className="w-4 h-4 mr-2" />
                {formattedDate}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dashboardDate}
                onSelect={(d) => d && setDashboardDate(d)}
                locale={ptBR}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {!log ? (
            <div className="bg-muted/30 border-2 border-dashed border-border rounded-2xl p-8 text-center space-y-2">
              <Flame className="w-10 h-10 text-muted-foreground mx-auto" />
              <p className="text-sm font-bold text-muted-foreground">
                Nenhuma avaliação ainda. Registre sua primeira medida!
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="bg-[color-mix(in_srgb,var(--brand-blue)_10%,transparent)] rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground">TMB</span>
                    <span className="text-lg font-extrabold text-[var(--brand-blue)]">
                      {log.tmb ?? 0} kcal
                    </span>
                  </div>
                  <div className="bg-muted/30 rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> Perfil
                    </span>
                    <span className="text-sm font-extrabold">{profileLabel}</span>
                  </div>
                  <div className="bg-muted/30 rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                      <Calculator className="w-3.5 h-3.5" /> Fórmula
                    </span>
                    <span className="text-sm font-extrabold text-right">{formulaLabel}</span>
                  </div>
                  <div className="bg-muted/30 rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground">NAF</span>
                    <span className="text-sm font-extrabold">{log.naf || '—'}</span>
                  </div>
                  {log.injuryFactor != null && log.injuryFactor > 1.0 && (
                    <div className="bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] rounded-2xl p-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent)]" /> Fator Injúria
                      </span>
                      <span className="text-sm font-extrabold text-[var(--accent)]">
                        ×{log.injuryFactor}
                      </span>
                    </div>
                  )}
                </div>

                <div className="bg-[color-mix(in_srgb,var(--brand-green)_10%,transparent)] border-2 border-[color-mix(in_srgb,var(--brand-green)_30%,transparent)] rounded-3xl p-4 flex flex-col items-center justify-center gap-1">
                  <p className="text-xs font-bold text-muted-foreground">VENTA Final</p>
                  <p className="text-5xl font-extrabold text-[var(--brand-green)]">
                    {log.ventaTarget ?? 0}
                  </p>
                  <p className="text-xs font-bold text-muted-foreground">kcal/dia</p>
                </div>
              </div>

              {Array.isArray(activities) && activities.length > 0 && (
                <div className="border-t-2 border-muted pt-4">
                  <h4 className="text-sm font-extrabold mb-2 flex items-center gap-1">
                    <Activity className="w-4 h-4 text-[var(--accent)]" /> Atividades Físicas
                  </h4>
                  <div className="space-y-1">
                    {activities.map((a: any, i: number) => (
                      <div
                        key={a.id || i}
                        className="flex items-center justify-between bg-muted/30 rounded-xl px-3 py-2"
                      >
                        <span className="text-xs font-bold">{a.item_name || a.name || '—'}</span>
                        <div className="flex gap-3 text-xs font-bold text-muted-foreground">
                          <span>MET: {a.met_value || a.met || '—'}</span>
                          <span>{a.duration_min || a.duration || 0}min</span>
                          <span className="text-[var(--accent)]">{a.energy_kcal || 0} kcal</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="evolution" className="mt-4">
          <MetabolicEvolutionChart logs={metabolicLogs} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
