import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useFeatureFlagsStore } from '@/stores/useFeatureFlagsStore'
import { StudiesPanel } from '@/components/studies/studies-panel'
import { GraduationCap } from 'lucide-react'

export default function Studies() {
  const navigate = useNavigate()
  const studiesEnabled = useFeatureFlagsStore((s) => s.isEnabled('studies'))

  // Feature desligada via Masterização: redireciona para /tasks com aviso discreto
  useEffect(() => {
    if (!studiesEnabled) {
      toast.info('O módulo de Estudos está desativado para sua conta.')
      navigate('/tasks', { replace: true })
    }
  }, [studiesEnabled, navigate])

  if (!studiesEnabled) return null

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in-up pb-10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[color-mix(in_srgb,var(--brand-blue)_15%,transparent)] flex items-center justify-center text-[var(--brand-blue)] shrink-0">
            <GraduationCap className="w-6 h-6" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate">Estudos</h2>
            <p className="text-xs sm:text-sm font-semibold text-muted-foreground mt-0.5 line-clamp-1">
              Cadernos, notas interconectadas e repetição espaçada
            </p>
          </div>
        </div>
      </div>

      <StudiesPanel />
    </div>
  )
}
