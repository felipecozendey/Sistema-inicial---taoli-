import { useMemo } from 'react'
import { Habit, useAppStore } from '@/stores/useAppStore'
import { HabitCard } from '@/components/habits/habit-card'
import { Shield, Sparkles, Flame, Trophy, Repeat } from 'lucide-react'

interface HabitsViewProps {
  selectedTags: string[]
}

export function HabitsView({ selectedTags }: HabitsViewProps) {
  const { habits } = useAppStore()

  // Filtragem puramente síncrona por tags (Zero Lag)
  const filteredHabits = useMemo(() => {
    return habits.filter((h) => selectedTags.length === 0 || selectedTags.includes(h.tagId))
  }, [habits, selectedTags])

  // Métricas consolidadas dos hábitos
  const today = new Date().toISOString().split('T')[0]
  const completedTodayCount = filteredHabits.filter((h) => h.completions.includes(today)).length
  const totalShields = filteredHabits.reduce((acc, h) => acc + (h.escudos || 0), 0)
  const activeStreaksCount = filteredHabits.filter((h) => h.completions.length > 0).length

  return (
    <div className="space-y-6">
      {/* Banner de Status dos Hábitos - Escudos e Progresso estilo Duolingo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Card Concluídos Hoje */}
        <div className="flex items-center gap-3.5 p-4 rounded-3xl bg-card border-2 border-b-4 border-[var(--brand-green)] shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[color-mix(in_srgb,var(--brand-green)_15%,transparent)] flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6 text-[var(--brand-green)]" strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Hoje</p>
            <p className="text-xl font-black text-foreground">
              {completedTodayCount} / {filteredHabits.length}
            </p>
            <p className="text-[11px] font-semibold text-[var(--brand-green)]">
              {filteredHabits.length > 0 && completedTodayCount === filteredHabits.length
                ? 'Todos feitos! 🎯'
                : 'hábitos concluídos'}
            </p>
          </div>
        </div>

        {/* Card Escudos Ativos */}
        <div className="flex items-center gap-3.5 p-4 rounded-3xl bg-card border-2 border-b-4 border-[var(--brand-blue)] shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[color-mix(in_srgb,var(--brand-blue)_15%,transparent)] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-[var(--brand-blue)]" strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Escudos de Proteção
            </p>
            <p className="text-xl font-black text-[var(--brand-blue)]">{totalShields}</p>
            <p className="text-[11px] font-semibold text-muted-foreground">
              Protegendo seus streaks
            </p>
          </div>
        </div>

        {/* Card Hábitos em Andamento */}
        <div className="flex items-center gap-3.5 p-4 rounded-3xl bg-card border-2 border-b-4 border-[var(--brand-amber)] shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[color-mix(in_srgb,var(--brand-amber)_15%,transparent)] flex items-center justify-center shrink-0">
            <Flame
              className="w-6 h-6 text-[color-mix(in_srgb,var(--brand-amber)_80%,black)]"
              strokeWidth={2.5}
            />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Com Sequência
            </p>
            <p className="text-xl font-black text-foreground">{activeStreaksCount}</p>
            <p className="text-[11px] font-semibold text-[color-mix(in_srgb,var(--brand-amber)_80%,black)]">
              Hábitos mantendo fogo 🔥
            </p>
          </div>
        </div>
      </div>

      {/* Lista de Hábitos Ativos ou Estado Vazio */}
      {filteredHabits.length === 0 ? (
        <div className="text-center p-10 bg-card rounded-3xl border-2 border-b-4 border-dashed border-border space-y-4 animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[color-mix(in_srgb,var(--brand-green)_10%,transparent)] flex items-center justify-center">
            <Repeat className="w-8 h-8 text-[var(--brand-green)]" strokeWidth={2.5} />
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-extrabold">Nenhum hábito cadastrado</h4>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto font-medium">
              Comece pequenos rituais diários para transformar sua rotina com consistência!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHabits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      )}
    </div>
  )
}
