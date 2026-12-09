import { useState } from 'react'
import { getErrorMessage } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES } from '../constants'
import { declareNoConditions, deleteCondition } from '../services/conditionsService'
import type { HealthCondition } from '../types'
import { useConditionEditor } from './useConditionEditor'
import { useHealthConditions } from './useHealthConditions'

// Conditions tab: list, inline editor, "no conditions" declaration and the step completion check.
export function useConditionsStep(onStepSaved: () => void) {
  const health = useHealthConditions()
  const editor = useConditionEditor()
  const showToast = useToast()
  const [isUpdating, setUpdating] = useState(false)
  const hasConditions = health.conditions.length > 0

  const runUpdate = async (action: () => Promise<void>, successMessage?: string) => {
    if (isUpdating) return
    setUpdating(true)
    try {
      await action()
      if (successMessage) showToast(successMessage)
    } catch (error) {
      showToast(getErrorMessage(error))
    } finally {
      setUpdating(false)
    }
  }

  const continueStep = () => {
    if (!hasConditions && !health.noConditionsDeclared) return showToast(DIAGNOSIS_MESSAGES.conditionsIncomplete)
    if (!hasConditions) showToast(DIAGNOSIS_MESSAGES.noConditionsSaved)
    onStepSaved()
  }

  return {
    query: health.query,
    conditions: health.conditions,
    hasConditions,
    isUpdating,
    noConditionsChecked: health.noConditionsDeclared && !hasConditions,
    setNoConditionsDeclared: (value: boolean) => void runUpdate(() => declareNoConditions(value)),
    editor,
    removeCondition: (condition: HealthCondition) =>
      void runUpdate(() => deleteCondition(condition.id), DIAGNOSIS_MESSAGES.conditionDeleted),
    continueStep,
  }
}
