import type { GoalType, HealthConditionType } from '@/features/diagnosis'
import type { DailyLog, MealOptionSet, MealType } from './types'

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

export const DAILY_MEAL_SEQUENCE: readonly MealType[] = ['breakfast', 'lunch', 'snack', 'snack', 'dinner']

export const MEAL_OPTIONS: Record<MealType, MealOptionSet> = {
  breakfast: {
    icon: '🥣',
    kcal: 380,
    options: [
      'Avena cocida con banano y canela',
      'Arepa de maíz con huevo y tomate',
      'Tostadas integrales con aguacate y fruta',
    ],
  },
  lunch: {
    icon: '🍲',
    kcal: 620,
    options: [
      'Pollo a la plancha con arroz y ensalada',
      'Lentejas guisadas con papa y verduras',
      'Pescado al horno con quinoa y vegetales',
    ],
  },
  snack: {
    icon: '🍎',
    kcal: 180,
    options: [
      'Manzana con semillas de calabaza',
      'Fruta fresca con avena',
      'Palitos de zanahoria con hummus',
    ],
  },
  dinner: {
    icon: '🥗',
    kcal: 430,
    options: [
      'Ensalada de garbanzos con vegetales',
      'Tortilla de verduras con papa',
      'Crema de verduras con tostada integral',
    ],
  },
}

export const FALLBACK_MEAL_DESCRIPTIONS: readonly string[] = [
  'Preparación sencilla de verduras, cereal integral y proteína tolerada',
  'Plato sencillo adaptado a tus restricciones',
]

export const KCAL_GOAL_FACTORS: Partial<Record<GoalType, number>> = {
  gain_muscle: 1.08,
  lose_weight: 0.92,
}

export const VERY_ACTIVE_KCAL_FACTOR = 1.05

export const PANTRY_SUGGESTION_MIN_LENGTH = 3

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
