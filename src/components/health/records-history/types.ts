import type { BowelType } from '@/stores/useAppStore'

export type HealthMetricCategory =
  | 'heart_rate'
  | 'blood_pressure'
  | 'glucose'
  | 'weight'
  | 'height'
  | 'hydration'
  | 'urine'
  | 'digestion'

export interface HealthMetricOption {
  id: HealthMetricCategory
  label: string
  emoji: string
  color: string
  description: string
  unit: string
}

export const HEALTH_METRIC_OPTIONS: HealthMetricOption[] = [
  {
    id: 'heart_rate',
    label: 'Frequência Cardíaca',
    emoji: '❤️',
    color: 'var(--brand-red)',
    description: 'Frequência cardíaca em repouso',
    unit: 'bpm',
  },
  {
    id: 'blood_pressure',
    label: 'Pressão Arterial',
    emoji: '🩺',
    color: 'var(--brand-blue)',
    description: 'Pressão sistólica e diastólica',
    unit: 'mmHg',
  },
  {
    id: 'glucose',
    label: 'Glicose',
    emoji: '🩸',
    color: 'var(--brand-purple)',
    description: 'Nível de glicemia capilar',
    unit: 'mg/dL',
  },
  {
    id: 'weight',
    label: 'Peso',
    emoji: '⚖️',
    color: 'var(--brand-green)',
    description: 'Peso corporal',
    unit: 'kg',
  },
  {
    id: 'height',
    label: 'Altura',
    emoji: '📏',
    color: 'var(--brand-blue)',
    description: 'Estatura aferida',
    unit: 'cm',
  },
  {
    id: 'hydration',
    label: 'Hidratação',
    emoji: '💧',
    color: 'var(--brand-blue)',
    description: 'Consumo diário de água',
    unit: 'ml',
  },
  {
    id: 'urine',
    label: 'Urina',
    emoji: '🟡',
    color: 'var(--brand-amber)',
    description: 'Escala de coloração urinária (1 a 6)',
    unit: 'escala',
  },
  {
    id: 'digestion',
    label: 'Digestão',
    emoji: '🚽',
    color: 'var(--accent)',
    description: 'Escala de Bristol fecal (1 a 7)',
    unit: 'escala',
  },
]

export const BRISTOL_SCALE: {
  type: BowelType
  label: string
  color: string
  description: string
}[] = [
  {
    type: 1,
    label: 'Tipo 1',
    color: 'var(--brand-red)',
    description: 'Pélotas duras separadas (como nozes)',
  },
  { type: 2, label: 'Tipo 2', color: 'var(--accent)', description: 'Formato de salsicha granular' },
  {
    type: 3,
    label: 'Tipo 3',
    color: 'var(--brand-green)',
    description: 'Salsicha com rachaduras na superfície',
  },
  {
    type: 4,
    label: 'Tipo 4',
    color: 'var(--brand-green)',
    description: 'Salsicha lisa e macia (Ideal)',
  },
  {
    type: 5,
    label: 'Tipo 5',
    color: 'var(--brand-amber)',
    description: 'Gotas macias com bordas nítidas',
  },
  {
    type: 6,
    label: 'Tipo 6',
    color: 'var(--accent)',
    description: 'Pedaços esfarrapados (Diarreia leve)',
  },
  {
    type: 7,
    label: 'Tipo 7',
    color: 'var(--brand-red)',
    description: 'Aquoso sem sólidos (Diarreia)',
  },
]

// URINE_SCALE: escala de coloração urinária sem token próprio (tons clínicos) — permanece hex
export const URINE_SCALE: { type: number; label: string; color: string; description: string }[] = [
  { type: 1, label: 'Transparente', color: '#FFF9C4', description: 'Excelente hidratação' },
  { type: 2, label: 'Am. Claro', color: '#FFF176', description: 'Hidratação adequada' },
  { type: 3, label: 'Amarelo', color: '#FFEE58', description: 'Hidratação moderada' },
  { type: 4, label: 'Am. Escuro', color: '#FBC02D', description: 'Beba mais água' },
  { type: 5, label: 'Âmbar', color: '#EF6C00', description: 'Desidratação moderada' },
  { type: 6, label: 'Marrom', color: '#6D4C41', description: 'Alerta de desidratação severa' },
]

export interface UnifiedHistoryEntry {
  id: string
  date: string // YYYY-MM-DD ou ISO
  timestamp: string // ISO completo
  category: HealthMetricCategory
  title: string
  value: string
  numericValue?: number
  unit?: string
  badge: string
  color: string
  details?: string
}

export interface UnifiedChartPoint {
  date: string
  rawDate: string
  hydration?: number
  urineColor?: number
  urineLabel?: string
  bristolType?: number
  bristolLabel?: string
  weight?: number
  height?: number
  heartRate?: number
  glucose?: number
  systolic?: number
  diastolic?: number
}
