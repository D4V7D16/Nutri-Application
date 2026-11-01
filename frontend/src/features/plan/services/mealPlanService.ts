import { getActiveGoal, getHealthConditions } from '@/features/diagnosis'
import { todayIsoDate } from '@/shared/lib/date'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { createEmptyDailyLog, DAILY_KCAL_TARGET, DEMO_COMPLETED_MEALS } from '../constants'
import { selectItemsForDate } from '../lib/dailyPlan'
import type { DailyLogsByDate, GenerateMealPlan, MealPlan } from '../types'
import { generateMockMealPlan } from './mockMealPlanGenerator'

export const generateMealPlan: GenerateMealPlan = generateMockMealPlan

export const mealPlanRepository = createUserScopedRepository<MealPlan | null>(STORAGE_ENTITIES.mealPlans, () => null)
export const dailyLogsRepository = createUserScopedRepository<DailyLogsByDate>(STORAGE_ENTITIES.dailyLogs, () => ({}))

const pendingGenerations = new Map<string, Promise<MealPlan>>()

async function generateAndStore(userId: string): Promise<MealPlan> {
  const plan = await generateMealPlan({
    userId,
    startDate: todayIsoDate(),
    dailyKcalTarget: DAILY_KCAL_TARGET,
    goalType: getActiveGoal(userId)?.type ?? null,
    healthConditions: getHealthConditions(userId).map((condition) => condition.description),
  })
  mealPlanRepository(userId).write(plan)
  return plan
}

// Reuses the stored plan; concurrent callers share one in-flight generation.
export function loadOrCreateMealPlan(userId: string): Promise<MealPlan> {
  const stored = mealPlanRepository(userId).read()
  if (stored) return Promise.resolve(stored)

  const pending = pendingGenerations.get(userId) ?? generateAndStore(userId).finally(() => pendingGenerations.delete(userId))
  pendingGenerations.set(userId, pending)
  return pending
}

export async function seedDemoPlan(userId: string): Promise<void> {
  const today = todayIsoDate()
  const plan = await loadOrCreateMealPlan(userId)
  const completedMealItemIds = selectItemsForDate(plan, today)
    .slice(0, DEMO_COMPLETED_MEALS)
    .map((item) => item.id)
  dailyLogsRepository(userId).write({ [today]: { ...createEmptyDailyLog(), completedMealItemIds } })
}
