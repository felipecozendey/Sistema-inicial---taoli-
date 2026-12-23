import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { GameButton } from '@/components/ui/game-button'
import { TaskForm } from '@/components/tasks/task-form'
import { HabitForm } from '@/components/habits/habit-form'
import { Plus, CheckSquare, Repeat } from 'lucide-react'

export function UnifiedCreateButton() {
  const [selectOpen, setSelectOpen] = useState(false)
  const [taskFormOpen, setTaskFormOpen] = useState(false)
  const [habitFormOpen, setHabitFormOpen] = useState(false)

  const handleSelect = (type: 'task' | 'habit') => {
    setSelectOpen(false)
    setTimeout(() => {
      if (type) setTaskFormOpen(true)
      else setHabitFormOpen(true)
    }, 200)
  }

  return (
    <>
      <Dialog open={selectOpen} onOpenChange={setSelectOpen}>
        <DialogTrigger asChild>
          <GameButton
            variant="primary"
            size="sm"
            aria-label="Criar novo"
            title="Criar novo"
            className="h-9 sm:h-10 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl flex items-center justify-center gap-1.5 font-black text-xs sm:text-sm shrink-0"
          >
            <Plus className="w-4 h-4 sm:w-4 sm:h-4" strokeWidth={3} />
            <span className="hidden sm:inline">Novo</span>
          </GameButton>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[400px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-extrabold text-center">Criar Novo</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <button
              onClick={() => handleSelect('task')}
              className="flex flex-col items-center gap-3 p-6 rounded-3xl border-2 border-b-4 border-[var(--brand-green)] bg-[color-mix(in_srgb,var(--brand-green)_10%,transparent)] hover:bg-[color-mix(in_srgb,var(--brand-green)_20%,transparent)] transition-all active:translate-y-1 active:border-b-0"
            >
              <div className="w-14 h-14 rounded-2xl bg-[var(--brand-green)] flex items-center justify-center">
                <CheckSquare className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <span className="font-extrabold text-[var(--brand-green)]">Nova Tarefa</span>
            </button>
            <button
              onClick={() => handleSelect('habit')}
              className="flex flex-col items-center gap-3 p-6 rounded-3xl border-2 border-b-4 border-[var(--brand-amber)] bg-[color-mix(in_srgb,var(--brand-amber)_10%,transparent)] hover:bg-[color-mix(in_srgb,var(--brand-amber)_20%,transparent)] transition-all active:translate-y-1 active:border-b-0"
            >
              <div className="w-14 h-14 rounded-2xl bg-[var(--brand-amber)] flex items-center justify-center">
                <Repeat
                  className="w-7 h-7 text-[color-mix(in_srgb,var(--brand-amber)_35%,black)]"
                  strokeWidth={2.5}
                />
              </div>
              <span className="font-extrabold text-[color-mix(in_srgb,var(--brand-amber)_35%,black)]">
                Novo Hábito
              </span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <TaskForm open={taskFormOpen} onOpenChange={setTaskFormOpen} hideTrigger />
      <HabitForm open={habitFormOpen} onOpenChange={setHabitFormOpen} hideTrigger />
    </>
  )
}
