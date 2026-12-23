// Cores de apresentação em tokens do tema (--brand-* guardam valores CSS completos)
export const MOODS = [
  { level: 1, emoji: '😩', label: 'Péssimo', color: 'var(--brand-red)' },
  { level: 2, emoji: '😕', label: 'Ruim', color: 'var(--accent)' },
  { level: 3, emoji: '😐', label: 'Neutro', color: 'var(--brand-amber)' },
  { level: 4, emoji: '🙂', label: 'Bom', color: 'var(--brand-blue)' },
  { level: 5, emoji: '😄', label: 'Excelente', color: 'var(--brand-green)' },
]

export const METRIC_CONFIG: Record<string, { labels: string[]; colors: string[] }> = {
  stress: {
    labels: ['Esgotado', 'Alto', 'Moderado', 'Leve', 'Calmo'],
    colors: [
      'var(--brand-red)',
      'var(--accent)',
      'var(--brand-amber)',
      'var(--brand-blue)',
      'var(--brand-green)',
    ],
  },
  anxiety: {
    labels: ['Crítico', 'Elevado', 'Moderado', 'Leve', 'Tranquilo'],
    colors: [
      'var(--brand-red)',
      'var(--accent)',
      'var(--brand-amber)',
      'var(--brand-blue)',
      'var(--brand-green)',
    ],
  },
  sleep: {
    labels: ['Péssima', 'Ruim', 'Regular', 'Boa', 'Revigorante'],
    colors: [
      'var(--brand-red)',
      'var(--accent)',
      'var(--brand-amber)',
      'var(--brand-blue)',
      'var(--brand-green)',
    ],
  },
  sadness: {
    labels: ['Profunda', 'Grave', 'Moderada', 'Leve', 'Alegre'],
    colors: [
      'var(--brand-red)',
      'var(--accent)',
      'var(--brand-amber)',
      'var(--brand-blue)',
      'var(--brand-green)',
    ],
  },
}

export const SCORE_METRICS = [
  { key: 'mood', label: 'Humor', color: 'var(--brand-green)' },
  { key: 'stress', label: 'Estresse', color: 'var(--accent)' },
  { key: 'anxiety', label: 'Ansiedade', color: 'var(--brand-red)' },
  { key: 'sleep', label: 'Sono', color: 'var(--brand-blue)' },
  { key: 'sadness', label: 'Tristeza', color: 'var(--brand-purple)' },
]

export function getColorForScore(score: number): string {
  const colors = [
    'var(--brand-red)',
    'var(--accent)',
    'var(--brand-amber)',
    'var(--brand-blue)',
    'var(--brand-green)',
  ]
  return colors[Math.max(0, Math.min(4, score - 1))]
}
