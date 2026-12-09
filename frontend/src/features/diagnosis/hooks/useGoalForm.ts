import { useState } from 'react'
import { getErrorMessage, toFieldErrors, type FieldErrors } from '@/shared/api'
import { todayIsoDate } from '@/shared/lib/date'
import { useToast } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, GOAL_ERROR_MESSAGES, GOAL_FIELDS } from '../constants'
import { requiresReplacement, toGoalForm, toGoalInput, validateGoalForm } from '../lib/goals'
import { saveActiveGoal } from '../services/goalsService'
import type { Goal, GoalField, GoalForm, GoalOutcome } from '../types'

// Goal form; changing the goal type while one is active asks what happened to the previous goal.
export function useGoalForm(active: Goal | null, currentWeightKg: number | null, onSaved: () => void) {
  const showToast = useToast()
  const [form, setForm] = useState<GoalForm>(() => toGoalForm(active))
  const [isReplacing, setReplacing] = useState(false)
  const [isSaving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<GoalField>>({})

  const setField = <K extends keyof GoalForm>(field: K, value: GoalForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  const commit = async (outcome: GoalOutcome | null) => {
    const input = toGoalInput(form, outcome)
    if (!input || isSaving) return
    setSaving(true)
    try {
      await saveActiveGoal(input)
      setReplacing(false)
      showToast(DIAGNOSIS_MESSAGES.goalSaved)
      onSaved()
    } catch (error) {
      setFieldErrors(toFieldErrors(error, GOAL_FIELDS))
      showToast(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const submit = () => {
    const error = validateGoalForm(form, currentWeightKg, todayIsoDate())
    if (error) return showToast(GOAL_ERROR_MESSAGES[error])
    if (form.type !== '' && requiresReplacement(active, form.type)) return setReplacing(true)
    void commit(null)
  }

  return {
    form,
    isReplacing,
    isSaving,
    fieldErrors,
    setField,
    submit,
    resolveReplacement: (outcome: GoalOutcome) => void commit(outcome),
    cancelReplacement: () => setReplacing(false),
  }
}
