import { getActiveGoal, getHealthConditions } from '@/features/diagnosis'
import { todayIsoDate } from '@/shared/lib/date'
import {
  createUserScopedRepository,
  STORAGE_ENTITIES,
} from '@/shared/storage'
import {
  createEmptyDailyLog,
  DAILY_KCAL_TARGET,
  DEMO_COMPLETED_MEALS,
} from '../constants'
import { selectItemsForDate } from '../lib/dailyPlan'
import type {
  DailyLogsByDate,
  GenerateMealPlan,
  MealPlan,
} from '../types'
import { generateMockMealPlan } from './mockMealPlanGenerator'

// Generador actual del plan alimenticio.
export const generateMealPlan: GenerateMealPlan = generateMockMealPlan

// Repositorio del plan actual.
export const mealPlanRepository =
  createUserScopedRepository<MealPlan | null>(
    STORAGE_ENTITIES.mealPlans,
    () => null,
  )

// Repositorio del historial de planes.
export const mealPlanHistoryRepository =
  createUserScopedRepository<MealPlan[]>(
    STORAGE_ENTITIES.mealPlanHistory,
    () => [],
  )

// Repositorio del registro diario.
export const dailyLogsRepository =
  createUserScopedRepository<DailyLogsByDate>(
    STORAGE_ENTITIES.dailyLogs,
    () => ({}),
  )

const pendingGenerations = new Map<string, Promise<MealPlan>>()

// Genera un plan utilizando los datos del diagnóstico del usuario.
async function generateAndStore(userId: string): Promise<MealPlan> {
  const activeGoal = getActiveGoal(userId)
  const healthConditions = getHealthConditions(userId)

  const plan = await generateMealPlan({
    userId,
    startDate: todayIsoDate(),
    dailyKcalTarget: DAILY_KCAL_TARGET,
    goalType: activeGoal?.type ?? null,

    // Conserva el tipo y la descripción de cada condición.
    healthConditions: healthConditions.map(
      (condition) =>
        `${condition.type}: ${condition.description}`,
    ),
  })

  mealPlanRepository(userId).write(plan)

  return plan
}

// Obtiene el plan actual o genera uno si todavía no existe.
export function loadOrCreateMealPlan(
  userId: string,
): Promise<MealPlan> {
  const stored = mealPlanRepository(userId).read()

  if (stored) {
    return Promise.resolve(stored)
  }

  const pending = pendingGenerations.get(userId)

  if (pending) {
    return pending
  }

  const generation = generateAndStore(userId).finally(() => {
    pendingGenerations.delete(userId)
  })

  pendingGenerations.set(userId, generation)

  return generation
}

// Devuelve los planes anteriores del usuario.
export function getMealPlanHistory(userId: string): MealPlan[] {
  return mealPlanHistoryRepository(userId).read()
}

// Archiva el plan vigente y genera uno nuevo.
export async function generateNewMealPlan(
  userId: string,
): Promise<MealPlan> {
  const currentPlan = mealPlanRepository(userId).read()

  if (currentPlan) {
    const history = mealPlanHistoryRepository(userId).read()

    const alreadyArchived = history.some(
      (plan) => plan.id === currentPlan.id,
    )

    if (!alreadyArchived) {
      mealPlanHistoryRepository(userId).write([
        currentPlan,
        ...history,
      ])
    }
  }

  return generateAndStore(userId)
}

// Inicializa los datos demostrativos del plan diario.
export async function seedDemoPlan(userId: string): Promise<void> {
  const today = todayIsoDate()
  const plan = await loadOrCreateMealPlan(userId)

  const completedMealItemIds = selectItemsForDate(plan, today)
    .slice(0, DEMO_COMPLETED_MEALS)
    .map((item) => item.id)

  dailyLogsRepository(userId).write({
    [today]: {
      ...createEmptyDailyLog(),
      completedMealItemIds,
    },
  })
}
