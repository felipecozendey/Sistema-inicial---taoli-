import { useState } from 'react'
import { format, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar as CalendarIcon, Clock, Hourglass, X } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type { DateRange } from 'react-day-picker'

export type TimeFilterMode = 'today' | 'week' | 'month' | 'scheduled' | 'deadline' | 'custom'

interface TaskDateFilterProps {
  mode: TimeFilterMode
  onModeChange: (mode: TimeFilterMode) => void
  customRange: DateRange | undefined
  onCustomRangeChange: (range: DateRange | undefined) => void
}

export function TaskDateFilter({
  mode,
  onModeChange,
  customRange,
  onCustomRangeChange,
}: TaskDateFilterProps) {
  const [popoverOpen, setPopoverOpen] = useState(false)

  const formatCustomLabel = () => {
    if (!customRange?.from) return 'Escolher Período'
    if (!customRange.to || isSameDay(customRange.from, customRange.to)) {
      return format(customRange.from, "dd 'de' MMM", { locale: ptBR })
    }
    const fromStr = format(customRange.from, 'dd/MM', { locale: ptBR })
    const toStr = format(customRange.to, 'dd/MM', { locale: ptBR })
    return `${fromStr} - ${toStr}`
  }

  // Corpo dos botões ativos usa os tokens da Fase D1; a aresta 3D (border-b-4)
  // vem dos utilitários edge-* (derivados do próprio token via color-mix).
  // Agenda (teal) e Período (laranja) não têm token próprio — reusam
  // --secondary e --accent, que acompanham os 6 temas.
  const activeCls = {
    today: 'bg-primary edge-primary',
    week: 'bg-secondary edge-secondary',
    month: 'bg-[var(--brand-purple)] edge-purple',
    scheduled: 'bg-secondary edge-secondary',
    deadline: 'bg-destructive edge-destructive',
    custom: 'bg-accent edge-accent',
  } as const

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 scrollbar-hide max-w-full">
      {/* Botão Hoje */}
      <button
        type="button"
        onClick={() => onModeChange('today')}
        title="Hoje"
        aria-label="Hoje"
        className={cn(
          'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs transition-all duration-150 flex items-center gap-1.5 select-none',
          mode === 'today'
            ? cn(
                'text-white hover:brightness-95 border-b-4 shadow-sm active:translate-y-1 active:border-b-0',
                activeCls.today,
              )
            : 'bg-card text-muted-foreground border-2 border-b-4 border-border hover:border-foreground/20 hover:text-foreground active:translate-y-0.5 active:border-b-2',
        )}
      >
        <span className="text-sm leading-none">☀️</span>
        <span className="hidden sm:inline">Hoje</span>
      </button>

      {/* Botão Semana */}
      <button
        type="button"
        onClick={() => onModeChange('week')}
        title="Esta Semana"
        aria-label="Esta Semana"
        className={cn(
          'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs transition-all duration-150 flex items-center gap-1.5 select-none',
          mode === 'week'
            ? cn(
                'text-white hover:brightness-95 border-b-4 shadow-sm active:translate-y-1 active:border-b-0',
                activeCls.week,
              )
            : 'bg-card text-muted-foreground border-2 border-b-4 border-border hover:border-foreground/20 hover:text-foreground active:translate-y-0.5 active:border-b-2',
        )}
      >
        <span className="text-sm leading-none">📅</span>
        <span className="hidden sm:inline">Semana</span>
      </button>

      {/* Botão Mês */}
      <button
        type="button"
        onClick={() => onModeChange('month')}
        title="Este Mês"
        aria-label="Este Mês"
        className={cn(
          'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs transition-all duration-150 flex items-center gap-1.5 select-none',
          mode === 'month'
            ? cn(
                'text-white hover:brightness-95 border-b-4 shadow-sm active:translate-y-1 active:border-b-0',
                activeCls.month,
              )
            : 'bg-card text-muted-foreground border-2 border-b-4 border-border hover:border-foreground/20 hover:text-foreground active:translate-y-0.5 active:border-b-2',
        )}
      >
        <span className="text-sm leading-none">🗓️</span>
        <span className="hidden sm:inline">Mês</span>
      </button>

      {/* Botão Agendado para */}
      <button
        type="button"
        onClick={() => onModeChange('scheduled')}
        title="Agendado para"
        aria-label="Agendado para"
        className={cn(
          'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs transition-all duration-150 flex items-center gap-1.5 select-none',
          mode === 'scheduled'
            ? cn(
                'text-white hover:brightness-95 border-b-4 shadow-sm active:translate-y-1 active:border-b-0',
                activeCls.scheduled,
              )
            : 'bg-card text-muted-foreground border-2 border-b-4 border-border hover:border-foreground/20 hover:text-foreground active:translate-y-0.5 active:border-b-2',
        )}
      >
        <Clock className="w-3.5 h-3.5" strokeWidth={2.5} />
        <span className="hidden sm:inline">Agenda</span>
      </button>

      {/* Botão Prazo limite */}
      <button
        type="button"
        onClick={() => onModeChange('deadline')}
        title="Prazo limite"
        aria-label="Prazo limite"
        className={cn(
          'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs transition-all duration-150 flex items-center gap-1.5 select-none',
          mode === 'deadline'
            ? cn(
                'text-white hover:brightness-95 border-b-4 shadow-sm active:translate-y-1 active:border-b-0',
                activeCls.deadline,
              )
            : 'bg-card text-muted-foreground border-2 border-b-4 border-border hover:border-foreground/20 hover:text-foreground active:translate-y-0.5 active:border-b-2',
        )}
      >
        <Hourglass className="w-3.5 h-3.5" strokeWidth={2.5} />
        <span className="hidden sm:inline">Prazo</span>
      </button>

      {/* Popover / DateRangePicker para Período Personalizado / Escolher Dia */}
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            onClick={() => {
              if (mode !== 'custom') {
                onModeChange('custom')
              }
            }}
            title={mode === 'custom' ? formatCustomLabel() : 'Personalizado'}
            aria-label={mode === 'custom' ? formatCustomLabel() : 'Período Personalizado'}
            className={cn(
              'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs transition-all duration-150 flex items-center gap-1.5 select-none',
              mode === 'custom'
                ? cn(
                    'text-white hover:brightness-95 border-b-4 shadow-sm active:translate-y-1 active:border-b-0',
                    activeCls.custom,
                  )
                : 'bg-card text-muted-foreground border-2 border-b-4 border-border hover:border-foreground/20 hover:text-foreground active:translate-y-0.5 active:border-b-2',
            )}
          >
            <CalendarIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
            {mode === 'custom' ? (
              <span className="inline text-xs">{formatCustomLabel()}</span>
            ) : (
              <span className="hidden sm:inline">Período</span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto p-3 rounded-3xl border-2 border-b-4 border-border shadow-xl"
          align="start"
          collisionPadding={12}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b">
              <p className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
                Escolha o período ou um dia
              </p>
              {customRange && (
                <button
                  type="button"
                  onClick={() => {
                    onCustomRangeChange(undefined)
                  }}
                  className="text-xs font-bold text-muted-foreground hover:text-destructive flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Limpar
                </button>
              )}
            </div>
            <Calendar
              mode="range"
              selected={customRange}
              onSelect={(range) => {
                onCustomRangeChange(range)
                onModeChange('custom')
                if (range?.from && range?.to && !isSameDay(range.from, range.to)) {
                  setPopoverOpen(false)
                }
              }}
              locale={ptBR}
              initialFocus
              numberOfMonths={1}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
