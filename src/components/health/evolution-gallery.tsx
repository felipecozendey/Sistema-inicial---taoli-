import { useMemo } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { safeFormatDateLong } from '@/lib/date-utils'

export function EvolutionGallery() {
  const { bodyMetrics } = useAppStore()

  const photos = useMemo(() => {
    return bodyMetrics
      .filter((m) => (m.photoUrls?.length ?? 0) > 0)
      .flatMap((m) => (m.photoUrls || []).map((url) => ({ url, date: m.date })))
  }, [bodyMetrics])

  if (photos.length === 0) {
    return (
      <div className="bg-card border-2 border-b-4 border-border rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-[color-mix(in_srgb,var(--brand-purple)_15%,transparent)] flex items-center justify-center">
            <span className="text-xl">📸</span>
          </div>
          <h3 className="text-lg font-extrabold">Galeria de Evolução</h3>
        </div>
        <div className="bg-muted/30 border-2 border-dashed border-border rounded-2xl p-8 text-center space-y-2">
          <span className="text-3xl block">📷</span>
          <p className="text-sm font-bold text-muted-foreground">
            Nenhuma avaliação ainda. Registre sua primeira medida!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card border-2 border-b-4 border-border rounded-3xl p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-[color-mix(in_srgb,var(--brand-purple)_15%,transparent)] flex items-center justify-center">
          <span className="text-xl">📸</span>
        </div>
        <h3 className="text-lg font-extrabold">Galeria de Evolução</h3>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {photos.map((photo, idx) => (
          <div key={idx} className="relative rounded-2xl overflow-hidden group">
            <img
              src={photo.url}
              alt={`Foto ${idx + 1}`}
              className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
              <p className="text-xs font-bold text-white">{safeFormatDateLong(photo.date)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
