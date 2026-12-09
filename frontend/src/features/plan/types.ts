import type { GoalType, HealthCondition } from '@/features/diagnosis'

export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export interface MealPlanItem {
  id: string
  dayNumber: number
  mealType: MealType
  description: string
  estimatedKcal: number
  icon: string
}

export interface MealPlan {
  id: string
  userId: string
  startDate: string
  endDate: string
  createdAt: string
  items: MealPlanItem[]
  generationMode?: 'simulated'
}

export type MealPlanCondition = Pick<HealthCondition, 'type' | 'description'>

export interface MealPlanInput {
  userId: string
  startDate: string
  dailyKcalTarget: number
  goalType: GoalType | null
  healthConditions: MealPlanCondition[]
  pantryFoods?: PantryFood[]
  latestMeasurement?: { weightKg: number; heightCm: number; activityLevel: string } | null
}

// Swap point for a real generator (e.g. a serverless function calling an AI API).
export type GenerateMealPlan = (input: MealPlanInput) => Promise<MealPlan>

export interface PantryFood {
  name: string
  expiryDate: string | null
}

export interface MealOption {
  mealType: MealType
  description: string
  icon: string
  calories: number
  keywords: readonly string[]
}

export interface PlanDay {
  dayNumber: number
  meals: MealPlanItem[]
}

export interface PlanPrerequisiteFacts {
  hasProfile: boolean
  hasMeasurement: boolean
  hasActiveGoal: boolean
}

export interface DailyLog {
  completedMealItemIds: string[]
  activityDone: boolean
}

export type DailyLogsByDate = Record<string, DailyLog>

export interface PlannedMeal extends MealPlanItem {
  done: boolean
}

export interface CalorieSummary {
  consumed: number
  target: number
  remaining: number
  percent: number
  completedMeals: number
  totalMeals: number
}

export type MealPlanStatus = 'loading' | 'ready' | 'error'
