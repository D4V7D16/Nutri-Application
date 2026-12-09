import { apiRequest } from '@/shared/api'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import type { DailyLogsByDate, MealCompletionsByPlan, MealPlan, MealPlans } from '../types'

export const dailyLogsRepository = createUserScopedRepository<DailyLogsByDate>(STORAGE_ENTITIES.dailyLogs, () => ({}))

export const mealCompletionsRepository = createUserScopedRepository<MealCompletionsByPlan>(STORAGE_ENTITIES.mealCompletions, () => ({}))

export function fetchMealPlans(): Promise<MealPlans> {
  return apiRequest<MealPlans>('/meal-plans')
}

// The backend reads measurement, goal, conditions and pantry from the user's saved data; it can take up to a minute.
export async function generateMealPlan(): Promise<MealPlan> {
  const { plan } = await apiRequest<{ plan: MealPlan }>('/meal-plans/generate', { method: 'POST' })
  return plan
}
