import { WEIGHT_DECIMALS, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { daysBetween } from '@/shared/lib/date'
import { formatDecimal, formatShortDate } from '@/shared/lib/format'
import { isValidNumberInput } from '@/shared/lib/number'
import { GOAL_OPTIONS } from '../constants'
import type { Goal, GoalForm, GoalFormError, GoalInput, GoalOutcome, GoalType } from '../types'

export function getGoalTitle(type: GoalType): string {
  return GOAL_OPTIONS.find((option) => option.value === type)?.title ?? type
}

export function describeGoal(goal: Goal): string {
  const parts = [
    goal.targetWeightKg === null ? null : `Meta: ${formatDecimal(goal.targetWeightKg)} kg`,
    goal.targetDate ? `Fecha objetivo: ${goal.targetDate}` : null,
    `Creado el ${formatShortDate(new Date(goal.createdAt))}`,
  ]
  return parts.filter(Boolean).join(' · ')
}

export function needsTargetWeight(type: GoalType | ''): boolean {
  return type !== '' && type !== 'maintain'
}

export function toGoalForm(goal: Goal | null): GoalForm {
  const targetWeightKg = goal?.targetWeightKg ?? null
  return {
    type: goal?.type ?? '',
    targetWeightKg: targetWeightKg === null ? '' : String(targetWeightKg),
    targetDate: goal?.targetDate ?? '',
  }
}

function validateTargetWeight(form: GoalForm, currentWeightKg: number): GoalFormError | null {
  if (!isValidNumberInput(form.targetWeightKg, WEIGHT_RANGE_KG, WEIGHT_DECIMALS)) return 'invalid_target'
  const target = Number(form.targetWeightKg)
  if (form.type === 'lose_weight' && target >= currentWeightKg) return 'target_not_below'
  if (form.type === 'gain_muscle' && target <= currentWeightKg) return 'target_not_above'
  return null
}

export function validateGoalForm(form: GoalForm, currentWeightKg: number | null, today: string): GoalFormError | null {
  if (form.type === '') return 'missing_type'
  if (currentWeightKg === null) return 'missing_measurement'
  const targetError = needsTargetWeight(form.type) ? validateTargetWeight(form, currentWeightKg) : null
  if (targetError) return targetError
  if (form.targetDate !== '' && daysBetween(today, form.targetDate) <= 0) return 'date_not_future'
  return null
}

// A different type replaces the active goal; the same type is an in-place edit.
export function requiresReplacement(active: Goal | null, type: GoalType): boolean {
  return active !== null && active.type !== type
}

export function toGoalInput(form: GoalForm, previousOutcome: GoalOutcome | null): GoalInput | null {
  if (form.type === '') return null
  return {
    type: form.type,
    targetWeightKg: needsTargetWeight(form.type) ? Number(form.targetWeightKg) : null,
    targetDate: form.targetDate || null,
    previousOutcome,
  }
}
