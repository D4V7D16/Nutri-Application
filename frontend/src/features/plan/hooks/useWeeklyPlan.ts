import { useState } from 'react'
import type { User } from '@/features/auth'
import { useRepositoryValue } from '@/shared/storage'
import { WEEKLY_PLAN_MESSAGES } from '../constants'
import { findSelectedPlan, groupPlanByDay, mergePlanHistory, sortPlansNewestFirst } from '../lib/planHistory'
import { findMissingPrerequisites } from '../lib/planPrerequisites'
import {
  generateNewMealPlan,
  getPlanPrerequisiteFacts,
  mealPlanHistoryRepository,
  mealPlanRepository,
} from '../services/mealPlanService'

interface Feedback {
  error: string
  notice: string
}

const EMPTY_FEEDBACK: Feedback = { error: '', notice: '' }

function hasCompleteProfile(user: User): boolean {
  return user.name.trim() !== '' && user.email.trim() !== ''
}

// Weekly plan state: current plan, read-only history, selection and on-demand generation behind the prerequisites.
export function useWeeklyPlan(user: User) {
  const current = useRepositoryValue(mealPlanRepository(user.id))
  const storedHistory = useRepositoryValue(mealPlanHistoryRepository(user.id))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isGenerating, setGenerating] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>(EMPTY_FEEDBACK)
  const history = sortPlansNewestFirst(mergePlanHistory(storedHistory, current))
  const selected = findSelectedPlan(history, current, selectedId)

  const runGeneration = async () => {
    setGenerating(true)
    setFeedback(EMPTY_FEEDBACK)
    try {
      await generateNewMealPlan(user.id)
      setSelectedId(null)
      setFeedback({ error: '', notice: WEEKLY_PLAN_MESSAGES.generated })
    } catch {
      setFeedback({ error: WEEKLY_PLAN_MESSAGES.failed, notice: '' })
    } finally {
      setGenerating(false)
    }
  }

  const generatePlan = async () => {
    const missing = findMissingPrerequisites(getPlanPrerequisiteFacts(user.id, hasCompleteProfile(user)))
    if (missing.length > 0) return setFeedback({ error: missing.join(' '), notice: '' })
    await runGeneration()
  }

  return {
    current,
    history,
    selected,
    days: selected ? groupPlanByDay(selected) : [],
    isSelectedCurrent: selected !== null && selected.id === current?.id,
    isGenerating,
    feedback,
    generatePlan,
    selectPlan: setSelectedId,
    showCurrentPlan: () => setSelectedId(null),
  }
}

export type WeeklyPlanController = ReturnType<typeof useWeeklyPlan>
