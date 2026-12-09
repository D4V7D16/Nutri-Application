export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export type GenerationMode = 'ai' | 'fallback'

export interface MealPlanItem {
  id: string
  dayNumber: number
  mealType: MealType
  description: string
  estimatedKcal: number
}

export interface MealPlan {
  id: string
  startDate: string
  endDate: string
  createdAt: string
  generationMode: GenerationMode
  dailyKcalTarget: number
  items: MealPlanItem[]
}

export interface MealPlans {
  current: MealPlan | null
  previous: MealPlan[]
}

export interface PlanDay {
  dayNumber: number
  date: string
  meals: MealPlanItem[]
}

export interface DailyLog {
  activityDone: boolean
}

export type DailyLogsByDate = Record<string, DailyLog>

export type MealCompletionsByPlan = Record<string, string[]>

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
