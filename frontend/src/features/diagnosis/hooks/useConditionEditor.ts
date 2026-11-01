import { useState } from 'react'
import { useToast } from '@/shared/ui'
import { CONDITION_ERROR_MESSAGES, DIAGNOSIS_MESSAGES, EMPTY_CONDITION_DRAFT } from '../constants'
import { toConditionDraft, toHealthCondition, validateConditionDraft } from '../lib/conditions'
import type { HealthCondition, HealthConditionDraft } from '../types'

interface EditorState {
  editing: HealthCondition | null
  draft: HealthConditionDraft
}

// Inline add/edit form state for one condition at a time.
export function useConditionEditor(onSave: (condition: HealthCondition) => void) {
  const showToast = useToast()
  const [state, setState] = useState<EditorState | null>(null)

  const setField = <K extends keyof HealthConditionDraft>(field: K, value: HealthConditionDraft[K]) => {
    setState((current) => current && { ...current, draft: { ...current.draft, [field]: value } })
  }

  const submit = () => {
    if (!state) return
    const error = validateConditionDraft(state.draft)
    const condition = toHealthCondition(state.draft, state.editing)
    if (error || !condition) return showToast(CONDITION_ERROR_MESSAGES[error ?? 'missing_type'])
    onSave(condition)
    setState(null)
    showToast(DIAGNOSIS_MESSAGES.conditionSaved)
  }

  return {
    isOpen: state !== null,
    isEditing: state?.editing != null,
    draft: state?.draft ?? EMPTY_CONDITION_DRAFT,
    setField,
    openNew: () => setState({ editing: null, draft: EMPTY_CONDITION_DRAFT }),
    openEdit: (condition: HealthCondition) => setState({ editing: condition, draft: toConditionDraft(condition) }),
    close: () => setState(null),
    submit,
  }
}

export type ConditionEditor = ReturnType<typeof useConditionEditor>
