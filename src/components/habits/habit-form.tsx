import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { GameButton } from '@/components/ui/game-button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAppStore, Habit } from '@/stores/useAppStore'
import { useProfessionalPatientWrite } from '@/hooks/use-professional-patient-write'
import { Plus, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const WEEKLY_GOALS = [1, 2, 3, 4, 5, 6, 7]

interface PatientContext {
  userId: string
  displayName?: string
  mode: 'professional'
}

interface HabitFormProps {
  editHabit?: Habit
  open?: boolean
  onOpenChange?: (open: boolean) => void
  hideTrigger?: boolean
  patientContext?: PatientContext
  onSavedSuccess?: () => void
}

export function HabitForm({
  editHabit,
  open: controlledOpen,
  onOpenChange,
  hideTrigger,
  patientContext,
  onSavedSuccess,
}: HabitFormProps) {
  const { tags, addHabit, updateHabit } = useAppStore()
  const { createHabitForPatient, updateHabitForPatient } = useProfessionalPatientWrite()
  const isProfessional = patientContext?.mode === 'professional'
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen
  const setOpen = (v: boolean) => {
    if (isControlled) onOpenChange?.(v)
    else setInternalOpen(v)
  }

  const [title, setTitle] = useState('')
  const [tagId, setTagId] = useState(tags[0]?.id || '')
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily')
  const [weekDays, setWeekDays] = useState<number[]>([1, 3, 5])
  const [weeklyGoal, setWeeklyGoal] = useState(3)
  const [targetCompletions, setTargetCompletions] = useState<number | ''>('')

  useEffect(() => {
    if (editHabit && open) {
      setTitle(editHabit.title)
      setTagId(editHabit.tagId)
      setFrequency(editHabit.frequency)
      setWeekDays(editHabit.weekDays)
      setWeeklyGoal(editHabit.weeklyGoal)
      setTargetCompletions(editHabit.targetCompletions || '')
    } else if (!open && !editHabit) {
      setTitle('')
      setTagId(tags[0]?.id || '')
      setFrequency('daily')
      setWeekDays([1, 3, 5])
      setWeeklyGoal(3)
      setTargetCompletions('')
    }
  }, [editHabit, open])

  const toggleDay = (day: number) =>
    setWeekDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const data = {
      title,
      tagId,
      frequency,
      weekDays: frequency === 'daily' ? [] : weekDays,
      weeklyGoal: frequency === 'weekly' ? weeklyGoal : 0,
      targetCompletions: targetCompletions === '' ? undefined : Number(targetCompletions),
    }

    if (isProfessional) {
      if (editHabit) {
        await updateHabitForPatient(editHabit.id, data)
      } else {
        await createHabitForPatient(data)
      }
      onSavedSuccess?.()
      setOpen(false)
      return
    }

    if (editHabit) updateHabit(editHabit.id, data)
    else addHabit(data)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <GameButton variant="outline" size="md" className="gap-2">
            <Plus className="w-5 h-5" strokeWidth={2.5} /> {editHabit ? 'Editar' : 'Novo'} Hábito
          </GameButton>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          {isProfessional && (
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white bg-[var(--brand-blue)]">
                Prescrição
              </span>
              <span className="text-xs font-bold text-muted-foreground truncate">
                Criando para: <strong>{patientContext?.displayName || 'Paciente'}</strong>
              </span>
            </div>
          )}
          <DialogTitle className="text-2xl font-extrabold">
            {editHabit ? 'Editar Hábito' : isProfessional ? 'Prescrever Hábito' : 'Criar Hábito'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="habit-title" className="font-bold">
              O que você quer cultivar?
            </Label>
            <Input
              id="habit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Beber 2L de água"
              className="rounded-2xl bg-muted/50 border-transparent font-semibold"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label className="font-bold">Tag</Label>
            <Select value={tagId} onValueChange={setTagId}>
              <SelectTrigger className="rounded-2xl bg-muted/50 border-transparent font-semibold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tags.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="font-bold">Frequência</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFrequency('daily')}
                className={cn(
                  'p-3 rounded-2xl text-sm font-bold border-2 border-b-4 transition-all active:translate-y-1 active:border-b-0',
                  frequency === 'daily'
                    ? 'border-accent bg-accent/10 text-accent-foreground'
                    : 'border-border bg-muted/50',
                )}
              >
                Diário
              </button>
              <button
                type="button"
                onClick={() => setFrequency('weekly')}
                className={cn(
                  'p-3 rounded-2xl text-sm font-bold border-2 border-b-4 transition-all active:translate-y-1 active:border-b-0',
                  frequency === 'weekly'
                    ? 'border-accent bg-accent/10 text-accent-foreground'
                    : 'border-border bg-muted/50',
                )}
              >
                Semanal
              </button>
            </div>
          </div>
          {frequency === 'weekly' && (
            <>
              <div className="space-y-2">
                <Label className="font-bold">Meta semanal</Label>
                <div className="grid grid-cols-4 gap-2">
                  {WEEKLY_GOALS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setWeeklyGoal(g)}
                      className={cn(
                        'py-2.5 rounded-2xl text-sm font-bold border-2 border-b-4 transition-all active:translate-y-1 active:border-b-0',
                        weeklyGoal === g
                          ? 'border-accent bg-accent/10 text-accent-foreground'
                          : 'border-border bg-muted/50',
                      )}
                    >
                      {g}x
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-1.5">
                {DAYS.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleDay(i)}
                    className={cn(
                      'flex-1 py-2 rounded-xl text-xs font-bold transition-all',
                      weekDays.includes(i)
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-muted/50 text-muted-foreground',
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="space-y-2">
            <Label className="font-bold">Meta de Longo Prazo (opcional)</Label>
            <Input
              type="number"
              min={1}
              value={targetCompletions}
              onChange={(e) =>
                setTargetCompletions(e.target.value === '' ? '' : Number(e.target.value))
              }
              placeholder="Ex: 50 vezes no total"
              className="rounded-2xl bg-muted/50 border-transparent font-semibold"
            />
          </div>
          {!editHabit && !isProfessional && (
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-[color-mix(in_srgb,var(--brand-blue)_10%,transparent)]">
              <Shield className="w-5 h-5 text-[var(--brand-blue)] shrink-0" strokeWidth={2.5} />
              <p className="text-xs font-semibold text-muted-foreground">
                Você começa com{' '}
                <span className="text-[var(--brand-blue)] font-bold">2 Escudos</span> de proteção de
                streak.
              </p>
            </div>
          )}
          <GameButton
            type="submit"
            variant={isProfessional ? 'primary' : 'gold'}
            size="lg"
            className="w-full"
          >
            {editHabit ? 'Salvar' : isProfessional ? 'Prescrever Hábito' : 'Criar Hábito'}
          </GameButton>
        </form>
      </DialogContent>
    </Dialog>
  )
}
