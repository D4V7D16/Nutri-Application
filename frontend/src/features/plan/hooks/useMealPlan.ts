
import { useEffect, useState } from 'react'
import {
  getMealPlanHistory,
  generateNewMealPlan,
  loadOrCreateMealPlan,
  mealPlanRepository,
} from '../services/mealPlanService'
import type { MealPlan, MealPlanStatus } from '../types'

interface MealPlanState {
  plan: MealPlan | null
  status: MealPlanStatus
}

function readInitialState(userId: string): MealPlanState {
  const stored = mealPlanRepository(userId).read()

  return stored
    ? { plan: stored, status: 'ready' }
    : { plan: null, status: 'loading' }
}

export function useMealPlan(userId: string) {
  const [state, setState] = useState<MealPlanState>(
    () => readInitialState(userId),
  )

  const [history, setHistory] = useState<MealPlan[]>(
    () => getMealPlanHistory(userId),
  )

  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    let isActive = true

    setState(readInitialState(userId))
    setHistory(getMealPlanHistory(userId))

    loadOrCreateMealPlan(userId)
      .then((plan) => {
        if (isActive) {
          setState({ plan, status: 'ready' })
          setHistory(getMealPlanHistory(userId))
        }
      })
      .catch(() => {
        if (isActive) {
          setState({ plan: null, status: 'error' })
        }
      })

    return () => {
      isActive = false
    }
  }, [userId])

  const generateNewPlan = async (): Promise<MealPlan> => {
    setIsGenerating(true)

    try {
      const plan = await generateNewMealPlan(userId)

      setState({ plan, status: 'ready' })
      setHistory(getMealPlanHistory(userId))

      return plan
    } finally {
      setIsGenerating(false)
    }
  }

  return {
    ...state,
    history,
    isGenerating,
    generateNewPlan,
  }
}
