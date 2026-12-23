import { useState } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { Trash2, Zap } from 'lucide-react'

export function MindEventStream({ dateStr }: { dateStr: string }) {
  const { mindEvents, addMindEvent, deleteMindEvent } = useAppStore()
  const [text, setText] = useState('')

  const dayEvents = mindEvents.filter((e) => e.date === dateStr)

  const handleAdd = () => {
    if (!text.trim()) return
    addMindEvent(text.trim())
    setText('')
  }

  return (
    <div className="bg-card border-2 border-b-4 border-border rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-2xl bg-[color-mix(in_srgb,var(--brand-green)_15%,transparent)] flex items-center justify-center">
          <Zap className="w-5 h-5 text-[var(--brand-green)]" />
        </div>
        <div>
          <h3 className="text-lg font-extrabold">O que aconteceu?</h3>
          <p className="text-xs text-muted-foreground font-semibold">
            Registre eventos e gatilhos do dia
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="O que aconteceu hoje?"
          className="flex-1 px-4 py-3 rounded-2xl bg-muted/50 border-transparent font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand-green)_30%,transparent)]"
        />
        <button
          onClick={handleAdd}
          className="px-4 py-3 rounded-2xl bg-[var(--brand-green)] text-white font-extrabold border-b-4 border-[color-mix(in_srgb,var(--brand-green)_75%,black)] active:translate-y-1 active:border-b-0 transition-all duration-150 whitespace-nowrap text-sm"
        >
          ⚡ Registrar
        </button>
      </div>

      {dayEvents.length > 0 && (
        <div className="space-y-2">
          {dayEvents.map((event) => (
            <div
              key={event.id}
              className="flex items-start gap-3 bg-muted/40 rounded-xl px-3 py-2.5 animate-fade-in-up"
            >
              <span className="text-sm flex-1 font-semibold">{event.description}</span>
              <span className="text-[10px] text-muted-foreground font-bold shrink-0">
                {new Date(event.createdAt).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              <button
                onClick={() => deleteMindEvent(event.id)}
                className="p-1 hover:bg-[color-mix(in_srgb,var(--brand-red)_10%,transparent)] hover:text-[var(--brand-red)] rounded-full transition-colors shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
