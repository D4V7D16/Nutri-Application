import type { RoutineLevel } from './types'

export const ROUTINE_QUERY_KEY = 'routine'

export const PREREQUISITES_MISSING_CODE = 'PREREQUISITES_MISSING'

export const DEFAULT_ROUTINE_LENGTH_DAYS = 7

export const ROUTINE_LEVEL_LABELS: Record<RoutineLevel, string> = {
  beginner: 'Nivel principiante',
  intermediate: 'Nivel intermedio',
  advanced: 'Nivel avanzado',
}

export const EXERCISE_ICONS = { timed: '⏱️', reps: '💪' } as const

export const REST_DAY = { icon: '😴', title: 'Descanso', subtitle: 'Día de recuperación' } as const

export const ROUTINE_MESSAGES = {
  loading: 'Cargando tu rutina…',
  empty: 'Aún no tienes una rutina para esta semana. La generamos con tu última medición, tu objetivo activo y tus condiciones de salud.',
  generating: 'Estamos generando tu rutina…',
  generatingHint: 'Puede tardar hasta un minuto. No cierres esta página.',
  generatedWithAi: 'Generada con IA',
  fallback: 'El servicio de IA no estaba disponible, así que generamos una rutina base con tus datos.',
  prerequisitesTitle: 'Completa estos datos para generar tu rutina',
} as const
