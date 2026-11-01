import { useToast } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES } from '../constants'
import type { HealthCondition } from '../types'
import { useConditionEditor } from './useConditionEditor'
import { useHealthConditions } from './useHealthConditions'

// Conditions tab: list, inline editor, "no conditions" declaration and the step completion check.
export function useConditionsStep(userId: string, onStepSaved: () => void) {
  const health = useHealthConditions(userId)
  const editor = useConditionEditor(health.saveCondition)
  const showToast = useToast()
  const hasConditions = health.conditions.length > 0

  const removeCondition = (condition: HealthCondition) => {
    health.deleteCondition(condition.id)
    showToast(DIAGNOSIS_MESSAGES.conditionDeleted)
  }

  const continueStep = () => {
    if (!hasConditions && !health.noConditionsDeclared) return showToast(DIAGNOSIS_MESSAGES.conditionsIncomplete)
    if (!hasConditions) showToast(DIAGNOSIS_MESSAGES.noConditionsSaved)
    onStepSaved()
  }

  return {
    conditions: health.conditions,
    hasConditions,
    noConditionsChecked: health.noConditionsDeclared && !hasConditions,
    setNoConditionsDeclared: health.setNoConditionsDeclared,
    editor,
    removeCondition,
    continueStep,
  }
}
