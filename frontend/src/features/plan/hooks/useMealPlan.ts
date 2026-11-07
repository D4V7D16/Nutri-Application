import { useRepositoryValue } from '@/shared/storage'
import { mealPlanRepository } from '../services/mealPlanService'
import type { MealPlan, MealPlanStatus } from '../types'

interface MealPlanState {
  plan: MealPlan | null
  status: MealPlanStatus
}

// HU-11: opening the dashboard never generates a plan; it reflects the stored plan, which the weekly section creates on request.
export function useMealPlan(userId: string): MealPlanState {
  const plan = useRepositoryValue(mealPlanRepository(userId))
  return { plan, status: 'ready' }
}
