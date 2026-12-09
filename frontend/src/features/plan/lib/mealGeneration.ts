import type { GoalType } from '@/features/diagnosis'
import { KCAL_GOAL_FACTORS, VERY_ACTIVE_KCAL_FACTOR } from '../constants'

export function calorieFactor(goalType: GoalType | null, activityLevel: string | undefined): number {
  const goalFactor = goalType ? (KCAL_GOAL_FACTORS[goalType] ?? 1) : 1
  const activityFactor = activityLevel === 'very_active' ? VERY_ACTIVE_KCAL_FACTOR : 1
  return goalFactor * activityFactor
}
