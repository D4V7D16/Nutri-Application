import { useState } from 'react'
import { useMeasurements } from '@/features/measurements'
import { todayIsoDate } from '@/shared/lib/date'
import { useToast } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, GOAL_ERROR_MESSAGES } from '../constants'
import { requiresReplacement, toGoalForm, validateGoalForm } from '../lib/goals'
import { saveGoal } from '../services/goalsService'
import type { GoalForm, GoalOutcome } from '../types'
import { useGoals } from './useGoals'

// Goal form; changing the goal type while one is active asks what happened to the previous goal.
export function useGoalForm(userId: string, onSaved: () => void) {
  const { goals, active, history } = useGoals(userId)
  const { latest } = useMeasurements(userId)
  const showToast = useToast()
  const [form, setForm] = useState<GoalForm>(() => toGoalForm(active))
  const [isReplacing, setReplacing] = useState(false)

  const setField = <K extends keyof GoalForm>(field: K, value: GoalForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const commit = (outcome: GoalOutcome | null) => {
    saveGoal(userId, form, outcome)
    setReplacing(false)
    showToast(DIAGNOSIS_MESSAGES.goalSaved)
    onSaved()
  }

  const submit = () => {
    const error = validateGoalForm(form, latest?.weightKg ?? null, todayIsoDate())
    if (error) return showToast(GOAL_ERROR_MESSAGES[error])
    if (form.type !== '' && requiresReplacement(goals, form.type)) return setReplacing(true)
    commit(null)
  }

  return {
    form,
    active,
    history,
    currentWeightKg: latest?.weightKg ?? null,
    isReplacing,
    setField,
    submit,
    resolveReplacement: commit,
    cancelReplacement: () => setReplacing(false),
  }
}
