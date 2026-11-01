import { createId } from '@/shared/lib/id'
import { CONDITION_TYPE_OPTIONS, PROFESSIONAL_SUMMARY, TYPES_WITH_SEVERITY, TYPES_WITH_TREATMENT } from '../constants'
import type { ConditionFormError, HealthCondition, HealthConditionDraft, HealthConditionType } from '../types'

export function requiresSeverity(type: HealthConditionType | ''): boolean {
  return type !== '' && TYPES_WITH_SEVERITY.includes(type)
}

export function asksTreatment(type: HealthConditionType | ''): boolean {
  return type !== '' && TYPES_WITH_TREATMENT.includes(type)
}

export function getConditionTypeOption(type: HealthConditionType) {
  return CONDITION_TYPE_OPTIONS.find((option) => option.value === type) ?? CONDITION_TYPE_OPTIONS[0]
}

export function validateConditionDraft(draft: HealthConditionDraft): ConditionFormError | null {
  if (draft.type === '') return 'missing_type'
  if (draft.description.trim() === '') return 'missing_description'
  if (requiresSeverity(draft.type) && draft.severity === '') return 'missing_severity'
  if (draft.diagnosedByProfessional === '') return 'missing_professional'
  if (asksTreatment(draft.type) && draft.underTreatment === '') return 'missing_treatment'
  return null
}

// Builds the stored entity from a validated draft, dropping fields the chosen type does not use.
export function toHealthCondition(draft: HealthConditionDraft, existing: HealthCondition | null): HealthCondition | null {
  if (validateConditionDraft(draft) !== null || draft.type === '' || draft.diagnosedByProfessional === '') return null
  const now = new Date().toISOString()
  return {
    id: existing?.id ?? createId(),
    type: draft.type,
    description: draft.description.trim(),
    severity: requiresSeverity(draft.type) && draft.severity !== '' ? draft.severity : null,
    diagnosedByProfessional: draft.diagnosedByProfessional,
    underTreatment: asksTreatment(draft.type) ? draft.underTreatment === 'yes' : null,
    notes: draft.notes.trim(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

export function toConditionDraft(condition: HealthCondition): HealthConditionDraft {
  return {
    type: condition.type,
    description: condition.description,
    severity: condition.severity ?? '',
    diagnosedByProfessional: condition.diagnosedByProfessional,
    underTreatment: condition.underTreatment === null ? '' : condition.underTreatment ? 'yes' : 'no',
    notes: condition.notes,
  }
}

export function upsertCondition(conditions: readonly HealthCondition[], condition: HealthCondition): HealthCondition[] {
  const exists = conditions.some((item) => item.id === condition.id)
  return exists ? conditions.map((item) => (item.id === condition.id ? condition : item)) : [...conditions, condition]
}

export function describeCondition(condition: HealthCondition): string {
  const parts = [
    PROFESSIONAL_SUMMARY[condition.diagnosedByProfessional],
    condition.underTreatment ? 'En tratamiento' : null,
    condition.notes ? `Evitar: ${condition.notes}` : null,
  ]
  return parts.filter(Boolean).join(' · ')
}
