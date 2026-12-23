export type FastingFeeling = 'good' | 'normal' | 'bad'

export type FastingLog = {
  id: string
  startTime: string
  endTime: string
  targetHours: number
  actualHours: number
  feeling: FastingFeeling
  completed: boolean
}

export type FastingProtocol = {
  hours: number
  label: string
  description: string
}

export const FASTING_PROTOCOLS: FastingProtocol[] = [
  { hours: 12, label: 'Leve', description: '12h' },
  { hours: 14, label: 'Moderado', description: '14h' },
  { hours: 16, label: 'Padrão', description: '16h' },
  { hours: 18, label: 'Avançado', description: '18h' },
  { hours: 20, label: 'Guerreiro', description: '20h' },
]

// Cores de apresentação em tokens do tema (--brand-* guardam valores CSS completos)
export function getMetabolicStage(elapsedHours: number): { text: string; color: string } {
  if (elapsedHours < 4) {
    return {
      text: 'Digestão ativa. Seu corpo está quebrando a última refeição. 🍏',
      color: 'var(--brand-green)',
    }
  }
  if (elapsedHours < 12) {
    return {
      text: 'Níveis de insulina caindo. Seu corpo começa a se preparar para usar gordura como energia. ⚡',
      color: 'var(--brand-amber)',
    }
  }
  if (elapsedHours < 16) {
    return {
      text: 'Lipólise ativa! Seu corpo entrou em estado de queima de gordura otimizada. 🔥',
      color: 'var(--accent)',
    }
  }
  return {
    text: 'Autofagia iniciada. Suas células começaram um processo de auto-limpeza e renovação celular. 🧠',
    color: 'var(--brand-purple)',
  }
}
