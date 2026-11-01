import { WEIGHT_DECIMALS, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { daysBetween } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { formatDecimal, formatShortDate } from '@/shared/lib/format'
import { isValidNumberInput } from '@/shared/lib/number'
import { GOAL_OPTIONS } from '../constants'
import type { Goal, GoalForm, GoalFormError, GoalOutcome, GoalType } from '../types'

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

export function findActiveGoal(goals: readonly Goal[]): Goal | null {
  return goals.find((goal) => goal.status === 'active') ?? null
}

export function goalHistory(goals: readonly Goal[]): Goal[] {
  return goals.filter((goal) => goal.status !== 'active').sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// A different type replaces the active goal; the same type is an in-place edit.
export function requiresReplacement(goals: readonly Goal[], type: GoalType): boolean {
  const active = findActiveGoal(goals)
  return active !== null && active.type !== type
}

function goalFields(form: GoalForm, type: GoalType): Pick<Goal, 'type' | 'targetWeightKg' | 'targetDate'> {
  return {
    type,
    targetWeightKg: needsTargetWeight(type) ? Number(form.targetWeightKg) : null,
    targetDate: form.targetDate || null,
  }
}

// Updates the active goal in place, or closes it with the given outcome and appends a new active goal.
export function applyGoalSave(goals: readonly Goal[], form: GoalForm, outcome: GoalOutcome | null): Goal[] {
  if (form.type === '') return [...goals]
  const fields = goalFields(form, form.type)
  const active = findActiveGoal(goals)
  if (active && active.type === form.type) return goals.map((goal) => (goal.id === active.id ? { ...goal, ...fields } : goal))
  const closed = goals.map((goal): Goal => (goal.status === 'active' ? { ...goal, status: outcome ?? 'abandoned' } : goal))
  return [...closed, { ...fields, id: createId(), status: 'active', createdAt: new Date().toISOString() }]
}
