import { useRef, useState } from 'react'
import { getErrorMessage, QUERY_KEYS, setQueryData, type ApiErrorDetail } from '@/shared/api'
import { WEEKLY_PLAN_MESSAGES } from '../constants'
import { getMissingPrerequisites } from '../lib/planDays'
import { generateMealPlan } from '../services/mealPlanService'
import type { MealPlan, MealPlans } from '../types'
import { useMealPlans } from './useMealPlans'

interface GenerationFeedback {
  error: string
  notice: string
  missing: ApiErrorDetail[]
}

const NO_FEEDBACK: GenerationFeedback = { error: '', notice: '', missing: [] }

function toFailureFeedback(error: unknown): GenerationFeedback {
  const missing = getMissingPrerequisites(error)
  return missing.length > 0 ? { ...NO_FEEDBACK, missing } : { ...NO_FEEDBACK, error: getErrorMessage(error) }
}

// The new plan becomes current and the replaced one moves to the read-only history, as the backend stores them.
function promotePlan(plans: MealPlans | undefined, plan: MealPlan): MealPlans {
  const previous = plans?.previous ?? []
  const replaced = plans?.current
  return { current: plan, previous: replaced && replaced.id !== plan.id ? [replaced, ...previous] : previous }
}

// Weekly plan from the API plus on-demand generation; replacing a current plan needs confirmation and the ref blocks double submits.
export function useWeeklyPlan() {
  const { query, current, previous } = useMealPlans()
  const [isGenerating, setGenerating] = useState(false)
  const [isConfirmingReplace, setConfirmingReplace] = useState(false)
  const [feedback, setFeedback] = useState<GenerationFeedback>(NO_FEEDBACK)
  const inFlight = useRef(false)

  const generate = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setGenerating(true)
    setFeedback(NO_FEEDBACK)
    try {
      const plan = await generateMealPlan()
      setQueryData<MealPlans>(QUERY_KEYS.mealPlans, (plans) => promotePlan(plans, plan))
      setFeedback({ ...NO_FEEDBACK, notice: WEEKLY_PLAN_MESSAGES.generated })
    } catch (error) {
      setFeedback(toFailureFeedback(error))
    } finally {
      inFlight.current = false
      setGenerating(false)
    }
  }

  return {
    query,
    current,
    previous,
    isGenerating,
    isConfirmingReplace,
    feedback,
    requestGeneration: () => {
      if (inFlight.current) return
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
