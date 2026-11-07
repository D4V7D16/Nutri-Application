import type { GoalType } from '@/features/diagnosis'
import { KCAL_GOAL_FACTORS, PANTRY_SUGGESTION_MIN_LENGTH, VERY_ACTIVE_KCAL_FACTOR } from '../constants'
import { normalizeText } from './foodRestrictions'

interface MealChoiceInput {
  options: readonly string[]
  pantryNames: readonly string[]
  rotation: number
}

function findPantryMatch(options: readonly string[], pantryNames: readonly string[]): string | null {
  for (const name of pantryNames) {
    if (name.length < PANTRY_SUGGESTION_MIN_LENGTH) continue
    const match = options.find((option) => normalizeText(option).includes(normalizeText(name)))
    if (match) return match
  }
  return null
}

// Prefers an option that already uses a pantry food; otherwise rotates the options and suggests a pantry food.
export function chooseMealDescription({ options, pantryNames, rotation }: MealChoiceInput): string {
  const pantryMatch = findPantryMatch(options, pantryNames)
  if (pantryMatch) return pantryMatch
  const option = options[rotation % options.length]
  if (pantryNames.length === 0) return option
  return `${option} (puedes aprovechar ${pantryNames[rotation % pantryNames.length]})`
}

export function calorieFactor(goalType: GoalType | null, activityLevel: string | undefined): number {
  const goalFactor = goalType ? (KCAL_GOAL_FACTORS[goalType] ?? 1) : 1
  const activityFactor = activityLevel === 'very_active' ? VERY_ACTIVE_KCAL_FACTOR : 1
  return goalFactor * activityFactor
}
