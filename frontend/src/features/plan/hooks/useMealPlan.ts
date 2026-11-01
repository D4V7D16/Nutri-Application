import { useEffect, useState } from 'react'
import { loadOrCreateMealPlan, mealPlanRepository } from '../services/mealPlanService'
import type { MealPlan, MealPlanStatus } from '../types'

interface MealPlanState {
  plan: MealPlan | null
  status: MealPlanStatus
}

function readInitialState(userId: string): MealPlanState {
  const stored = mealPlanRepository(userId).read()
  return stored ? { plan: stored, status: 'ready' } : { plan: null, status: 'loading' }
}

// Starts from the stored plan to avoid a loading flash, and generates one when none exists.
export function useMealPlan(userId: string): MealPlanState {
  const [state, setState] = useState<MealPlanState>(() => readInitialState(userId))
  const needsGeneration = state.plan === null

  useEffect(() => {
    if (!needsGeneration) return
    let isActive = true
    loadOrCreateMealPlan(userId)
      .then((plan) => isActive && setState({ plan, status: 'ready' }))
      .catch(() => isActive && setState({ plan: null, status: 'error' }))
    return () => {
      isActive = false
    }
  }, [userId, needsGeneration])

  return state
}
