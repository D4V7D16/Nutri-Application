import type { Mood } from '@/features/measurements'
import type { SelectOption } from '@/shared/ui'
import type { ProgressSaveResult } from './types'

export const MOOD_OPTIONS: readonly SelectOption<Mood>[] = [
  { value: 'energetic', label: 'Con energía' },
  { value: 'good', label: 'Bien' },
  { value: 'tired', label: 'Con cansancio' },
  { value: 'stressed', label: 'Estresado/a' },
]

export const DEFAULT_MOOD: Mood = 'energetic'

export const BASELINE_ENTRY_LABEL = 'Registrada en Mi diagnóstico'

export const PROGRESS_MESSAGES: Record<ProgressSaveResult, string> = {
  saved: 'Registro de progreso guardado',
  invalid: 'Ingresa una fecha y un peso válido',
  missing_baseline: 'Primero registra tu medición base en Mi diagnóstico',
}
