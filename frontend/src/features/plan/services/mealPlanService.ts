import type { User } from '@/features/auth'
import { getActiveGoal, getHealthConditions } from '@/features/diagnosis'
import { getLatestMeasurement } from '@/features/measurements'
import { getPantryItemNames } from '@/features/pantry'
import { todayIsoDate } from '@/shared/lib/date'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { createEmptyDailyLog, DAILY_KCAL_TARGET, DEMO_COMPLETED_MEALS } from '../constants'
import { selectItemsForDate } from '../lib/dailyPlan'
import { mergePlanHistory } from '../lib/planHistory'
import { findMissingPrerequisites, hasCompleteProfile } from '../lib/planPrerequisites'
import type { DailyLogsByDate, GenerateMealPlan, MealPlan, PlanPrerequisiteFacts } from '../types'
import { generateMockMealPlan } from './mockMealPlanGenerator'

export const generateMealPlan: GenerateMealPlan = generateMockMealPlan

export const mealPlanRepository = createUserScopedRepository<MealPlan | null>(STORAGE_ENTITIES.mealPlans, () => null)
export const mealPlanHistoryRepository = createUserScopedRepository<MealPlan[]>(STORAGE_ENTITIES.mealPlanHistory, () => [])
export const dailyLogsRepository = createUserScopedRepository<DailyLogsByDate>(STORAGE_ENTITIES.dailyLogs, () => ({}))

const pendingGenerations = new Map<string, Promise<MealPlan>>()

function appendToHistory(userId: string, ...plans: Array<MealPlan | null>): void {
  const repository = mealPlanHistoryRepository(userId)
  repository.write(mergePlanHistory(repository.read(), ...plans))
}

async function generateAndStore(userId: string): Promise<MealPlan> {
  const plan = await generateMealPlan({
    userId,
    startDate: todayIsoDate(),
    dailyKcalTarget: DAILY_KCAL_TARGET,
    goalType: getActiveGoal(userId)?.type ?? null,
    healthConditions: getHealthConditions(userId).map(({ type, description }) => ({ type, description })),
    pantryItems: getPantryItemNames(userId),
    latestMeasurement: getLatestMeasurement(userId),
  })
  mealPlanRepository(userId).write(plan)
  appendToHistory(userId, plan)
  return plan
}

export function getPlanPrerequisiteFacts(userId: string, hasProfile: boolean): PlanPrerequisiteFacts {
  return {
    hasProfile,
    hasMeasurement: getLatestMeasurement(userId) !== null,
    hasActiveGoal: getActiveGoal(userId) !== null,
  }
}

// Shared by the weekly plan (HU-11) and the exercise routine (HU-13), which has the same prerequisites.
export function getMissingPlanPrerequisites(user: User): string[] {
  return findMissingPrerequisites(getPlanPrerequisiteFacts(user.id, hasCompleteProfile(user)))
}

// Reuses the stored plan; concurrent callers share one in-flight generation.
export function loadOrCreateMealPlan(userId: string): Promise<MealPlan> {
  const stored = mealPlanRepository(userId).read()
  if (stored) return Promise.resolve(stored)

  const pending = pendingGenerations.get(userId) ?? generateAndStore(userId).finally(() => pendingGenerations.delete(userId))
  pendingGenerations.set(userId, pending)
  return pending
}

// Replaces the current plan and keeps the previous one in the read-only history.
export async function generateNewMealPlan(userId: string): Promise<MealPlan> {
  const previous = mealPlanRepository(userId).read()
  const plan = await generateAndStore(userId)
  appendToHistory(userId, previous, plan)
  return plan
}

export async function seedDemoPlan(userId: string): Promise<void> {
  const today = todayIsoDate()
  const plan = await loadOrCreateMealPlan(userId)
  appendToHistory(userId, plan)
  const completedMealItemIds = selectItemsForDate(plan, today)
    .slice(0, DEMO_COMPLETED_MEALS)
    .map((item) => item.id)
  dailyLogsRepository(userId).write({ [today]: { ...createEmptyDailyLog(), completedMealItemIds } })
}
