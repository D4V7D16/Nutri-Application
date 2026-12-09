import { useState } from 'react'
import { getErrorMessage, toFieldErrors, type FieldErrors } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { CONDITION_ERROR_MESSAGES, CONDITION_FIELDS, DIAGNOSIS_MESSAGES, EMPTY_CONDITION_DRAFT } from '../constants'
import { toConditionDraft, toConditionInput, validateConditionDraft } from '../lib/conditions'
import { saveCondition } from '../services/conditionsService'
import type { ConditionField, HealthCondition, HealthConditionDraft } from '../types'

interface EditorState {
  editing: HealthCondition | null
  draft: HealthConditionDraft
}

// Inline add/edit form for one condition at a time; backend validation messages land on their fields.
export function useConditionEditor() {
  const showToast = useToast()
  const [state, setState] = useState<EditorState | null>(null)
  const [isSaving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ConditionField>>({})

  const open = (next: EditorState | null) => {
    setState(next)
    setFieldErrors({})
  }

  const setField = <K extends keyof HealthConditionDraft>(field: K, value: HealthConditionDraft[K]) => {
    setState((current) => current && { ...current, draft: { ...current.draft, [field]: value } })
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  const persist = async (current: EditorState) => {
    const input = toConditionInput(current.draft)
    if (!input) return showToast(CONDITION_ERROR_MESSAGES[validateConditionDraft(current.draft) ?? 'missing_type'])
    setSaving(true)
    try {
      await saveCondition(input, current.editing?.id ?? null)
      open(null)
      showToast(DIAGNOSIS_MESSAGES.conditionSaved)
    } catch (error) {
      setFieldErrors(toFieldErrors(error, CONDITION_FIELDS))
      showToast(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return {
    isOpen: state !== null,
    isEditing: state?.editing != null,
    isSaving,
    draft: state?.draft ?? EMPTY_CONDITION_DRAFT,
    fieldErrors,
    setField,
    openNew: () => open({ editing: null, draft: EMPTY_CONDITION_DRAFT }),
    openEdit: (condition: HealthCondition) => open({ editing: condition, draft: toConditionDraft(condition) }),
    close: () => open(null),
    submit: () => {
      if (state && !isSaving) void persist(state)
    },
  }
}

export type ConditionEditor = ReturnType<typeof useConditionEditor>
