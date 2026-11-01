import type { DailyLog, MealTemplate, MealType } from './types'

export const DAILY_KCAL_TARGET = 1800

export const DAILY_MOVEMENT_MINUTES = 30

export const MEAL_PLAN_LENGTH_DAYS = 7

export const DEMO_COMPLETED_MEALS = 2

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'DESAYUNO',
  lunch: 'ALMUERZO',
  snack: 'MERIENDA',
  dinner: 'CENA',
}

export const MOCK_MEAL_TEMPLATES: readonly MealTemplate[] = [
  { mealType: 'breakfast', icon: '🥣', description: 'Avena con leche y fruta', estimatedKcal: 400 },
  { mealType: 'lunch', icon: '🍗', description: 'Pollo a la plancha con arroz', estimatedKcal: 650 },
  { mealType: 'snack', icon: '🥛', description: 'Yogur con nueces', estimatedKcal: 200 },
  { mealType: 'dinner', icon: '🥗', description: 'Ensalada fresca con atún', estimatedKcal: 400 },
]

export function createEmptyDailyLog(): DailyLog {
  return { completedMealItemIds: [], activityDone: false }
}

export const PLAN_MESSAGES = {
  mealDone: 'Comida marcada como realizada',
  mealPending: 'Comida marcada como pendiente',
  activityDone: '¡Buen trabajo! Actividad registrada',
  activityPending: 'Actividad pendiente',
  generating: 'Estamos preparando tu plan…',
  generationFailed: 'No pudimos generar tu plan. Intenta de nuevo más tarde.',
} as const
