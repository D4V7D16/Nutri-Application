import { useRepositoryValue } from '@/shared/storage'
import { selectPreviousPlans } from '../lib/planHistory'
import { mealPlanHistoryRepository, mealPlanRepository } from '../services/mealPlanService'
import type { MealPlan, MealPlanStatus } from '../types'

interface MealPlanState {
  plan: MealPlan | null
  history: MealPlan[]
  status: MealPlanStatus
}

// HU-11: opening the dashboard never generates a plan; it reflects the stored plan and the read-only history of previous plans.
export function useMealPlan(userId: string): MealPlanState {
  const plan = useRepositoryValue(mealPlanRepository(userId))
  const storedHistory = useRepositoryValue(mealPlanHistoryRepository(userId))
  return { plan, history: selectPreviousPlans(storedHistory, plan?.id ?? null), status: 'ready' }
}
