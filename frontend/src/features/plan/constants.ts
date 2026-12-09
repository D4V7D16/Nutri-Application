import type { DailyLog, MealType } from './types'

export const DEFAULT_DAILY_KCAL_TARGET = 1800

export const DAILY_MOVEMENT_MINUTES = 30

export const DEFAULT_MEAL_PLAN_LENGTH_DAYS = 7

export const PREREQUISITES_MISSING_CODE = 'PREREQUISITES_MISSING'

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'DESAYUNO',
  lunch: 'ALMUERZO',
  snack: 'MERIENDA',
  dinner: 'CENA',
}

export const MEAL_TYPE_ICONS: Record<MealType, string> = {
  breakfast: '🥣',
  lunch: '🍲',
  snack: '🍎',
  dinner: '🥗',
}

export const MEAL_DISPLAY_ORDER: readonly MealType[] = ['breakfast', 'lunch', 'snack', 'dinner']

export function createEmptyDailyLog(): DailyLog {
  return { activityDone: false }
}

export const PLAN_MESSAGES = {
  mealDone: 'Comida marcada como realizada',
  mealPending: 'Comida marcada como pendiente',
  activityDone: '¡Buen trabajo! Actividad registrada',
  activityPending: 'Actividad pendiente',
  loading: 'Cargando tu plan…',
  noPlan: 'Aún no tienes un plan de alimentación. Genéralo en tu plan semanal.',
  noMealsToday: 'Tu plan semanal no incluye comidas para hoy. Genera un plan nuevo en tu plan semanal.',
} as const

export const WEEKLY_PLAN_MESSAGES = {
  loading: 'Cargando tu plan semanal…',
  empty: 'Aún no tienes un plan para esta semana. Lo generamos con tu última medición, tu objetivo activo, tus condiciones de salud y tu despensa.',
  generating: 'Estamos generando tu plan con IA…',
  generatingHint: 'Puede tardar hasta un minuto. No cierres esta página.',
  generated: 'Tu nuevo plan semanal está listo.',
  generatedWithAi: 'Generado con IA',
  fallback: 'El servicio de IA no estaba disponible, así que generamos un plan base con tus datos.',
  prerequisitesTitle: 'Completa estos datos para generar tu plan',
  replaceTitle: '¿Quieres reemplazar tu plan actual?',
  replaceDescription: 'Tu plan vigente pasará al historial en modo de solo lectura y se generará uno nuevo.',
} as const
