import { useState } from 'react'
import { QUERY_KEYS, setQueryData } from '@/shared/api'
import { useGeneration } from '@/shared/generation'
import { WEEKLY_PLAN_MESSAGES } from '../constants'
import { generateMealPlan } from '../services/mealPlanService'
import type { MealPlan, MealPlans } from '../types'
import { useMealPlans } from './useMealPlans'

// The new plan becomes current and the replaced one moves to the read-only history, as the backend stores them.
function promotePlan(plans: MealPlans | undefined, plan: MealPlan): MealPlans {
  const previous = plans?.previous ?? []
  const replaced = plans?.current
  return { current: plan, previous: replaced && replaced.id !== plan.id ? [replaced, ...previous] : previous }
}

async function generateAndStorePlan(): Promise<void> {
  const plan = await generateMealPlan()
  setQueryData<MealPlans>(QUERY_KEYS.mealPlans, (plans) => promotePlan(plans, plan))
}

// Weekly plan from the API plus on-demand generation; replacing a current plan needs confirmation first.
export function useWeeklyPlan() {
  const { query, current, previous } = useMealPlans()
  const { isGenerating, feedback, generate } = useGeneration({
    request: generateAndStorePlan,
    successNotice: WEEKLY_PLAN_MESSAGES.generated,
  })
  const [isConfirmingReplace, setConfirmingReplace] = useState(false)

  return {
    query,
    current,
    previous,
    isGenerating,
    isConfirmingReplace,
    feedback,
    requestGeneration: () => {
      if (isGenerating) return
      if (current) return setConfirmingReplace(true)
      void generate()
    },
    confirmReplace: () => {
      setConfirmingReplace(false)
      void generate()
    },
    cancelReplace: () => setConfirmingReplace(false),
  }
}

export type WeeklyPlanController = ReturnType<typeof useWeeklyPlan>
