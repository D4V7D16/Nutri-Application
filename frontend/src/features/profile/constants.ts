import type { UserRole } from '@/features/auth'
import type { SelectOption } from '@/shared/ui'
import type { AlertOption, AlertPreferences } from './types'

export const ROLE_OPTIONS: readonly SelectOption<UserRole>[] = [
  { value: 'user', label: 'Usuario' },
  { value: 'student', label: 'Estudiante' },
  { value: 'nutritionist', label: 'Profesional de nutrición' },
]

export const ALERT_OPTIONS: readonly AlertOption[] = [
  { key: 'mealReminders', title: 'Recordatorios de comidas', description: 'Recordatorios para mantener tu rutina.' },
  { key: 'expiryAlerts', title: 'Alertas de vencimiento', description: 'Avisos sobre alimentos próximos a vencer.' },
  { key: 'tips', title: 'Consejos y recomendaciones', description: 'Sugerencias generales de hábitos saludables.' },
]

export function createDefaultAlertPreferences(): AlertPreferences {
  return { mealReminders: true, expiryAlerts: true, tips: true }
}

export const PROFILE_MESSAGES = {
  saved: 'Perfil actualizado en esta sesión',
  invalid: 'Revisa el nombre y el correo electrónico',
  alertsSaved: 'Preferencias de alertas guardadas en esta sesión',
  resetConfirm: '¿Seguro que deseas borrar todos los datos de NutriVida guardados en este dispositivo?',
  resetDone: 'Datos restablecidos',
} as const
