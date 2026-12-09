import type { AlertOption, AlertPreferences } from './types'

export const PROFILE_FIELDS = ['name', 'birthDate', 'sex'] as const

export const ALERT_OPTIONS: readonly AlertOption[] = [
  { key: 'mealReminders', title: 'Recordatorios de comidas', description: 'Recordatorios para mantener tu rutina.' },
  { key: 'expiryAlerts', title: 'Alertas de vencimiento', description: 'Avisos sobre alimentos próximos a vencer.' },
  { key: 'tips', title: 'Consejos y recomendaciones', description: 'Sugerencias generales de hábitos saludables.' },
]

export function createDefaultAlertPreferences(): AlertPreferences {
  return { mealReminders: true, expiryAlerts: true, tips: true }
}

export const PROFILE_MESSAGES = {
  loading: 'Cargando tu perfil…',
  saved: 'Perfil actualizado',
  invalid: 'Revisa los datos marcados',
  alertsSaved: 'Preferencias de alertas guardadas en este dispositivo',
} as const

export const NAME_REQUIRED_MESSAGE = 'El nombre es obligatorio.'
