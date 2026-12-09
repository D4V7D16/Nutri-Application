import type { GoalType, HealthConditionType } from '@/features/diagnosis'
import type { DailyLog, MealOption, MealType } from './types'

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

export const MEAL_DISPLAY_ORDER: readonly MealType[] = ['breakfast', 'lunch', 'snack', 'dinner']

// Shown when every option of a meal type conflicts with the registered restrictions.
export const PENDING_REVIEW_MEAL: Omit<MealOption, 'mealType'> = {
  description: 'Comida pendiente de revisión según las restricciones registradas',
  icon: '⚠️',
  calories: 0,
  keywords: [],
}

export const KCAL_GOAL_FACTORS: Partial<Record<GoalType, number>> = {
  gain_muscle: 1.08,
  lose_weight: 0.92,
}

export const VERY_ACTIVE_KCAL_FACTOR = 1.05

export const RESTRICTING_CONDITION_TYPES: readonly HealthConditionType[] = ['allergy', 'intolerance', 'dietary_restriction']

const DAIRY_KEYWORDS = ['leche', 'queso', 'yogur', 'crema', 'mantequilla', 'lactosa']
const GLUTEN_KEYWORDS = ['trigo', 'pan', 'tostada', 'harina', 'pasta', 'avena']
const PEANUT_KEYWORDS = ['maní', 'cacahuate']
const VEGETARIAN_KEYWORDS = ['pollo', 'carne', 'cerdo', 'pescado', 'atún', 'res', 'jamón']

// Condition descriptions (matched without accents or case) mapped to the food words they exclude.
export const RESTRICTION_KEYWORDS: Record<string, readonly string[]> = {
  lactosa: DAIRY_KEYWORDS,
  leche: DAIRY_KEYWORDS,
  gluten: GLUTEN_KEYWORDS,
  trigo: GLUTEN_KEYWORDS,
  maní: PEANUT_KEYWORDS,
  'frutos secos': ['nueces', 'almendras', 'maní', 'semillas', 'pistacho', 'marañón'],
  mariscos: ['camarón', 'langostino', 'mariscos', 'calamar'],
  pescado: ['pescado', 'atún', 'salmón', 'tilapia'],
  huevo: ['huevo', 'tortilla'],
  soya: ['soya', 'soja', 'tofu'],
  vegetariana: VEGETARIAN_KEYWORDS,
  vegetariano: VEGETARIAN_KEYWORDS,
  vegana: [...VEGETARIAN_KEYWORDS, 'huevo', 'leche', 'queso', 'yogur', 'miel', 'mantequilla'],
  vegano: [...VEGETARIAN_KEYWORDS, 'huevo', 'leche', 'queso', 'yogur', 'miel', 'mantequilla'],
  'sin cerdo': ['cerdo', 'jamón', 'tocino'],
}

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

export const PLAN_PREREQUISITE_MESSAGES = {
  profile: 'Completa tu perfil (nombre y correo).',
  measurement: 'Registra al menos una medición en tu progreso.',
  goal: 'Define un objetivo activo en Diagnóstico.',
} as const

export const WEEKLY_PLAN_MESSAGES = {
  generated: 'Tu plan semanal de demostración se generó y quedó guardado.',
  failed: 'No fue posible generar el plan. Inténtalo nuevamente.',
} as const
