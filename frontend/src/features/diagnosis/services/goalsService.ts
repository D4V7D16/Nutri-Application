import { getLatestMeasurement } from '@/features/measurements'
import { evaluateGoalWarnings } from '@/features/warnings'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { applyGoalSave, findActiveGoal } from '../lib/goals'
import type { Goal, GoalForm, GoalOutcome } from '../types'

export const goalsRepository = createUserScopedRepository<Goal[]>(STORAGE_ENTITIES.goals, () => [])

export function getActiveGoal(userId: string): Goal | null {
  return findActiveGoal(goalsRepository(userId).read())
}

// Persists the goal change and checks the target against the latest height.
export function saveGoal(userId: string, form: GoalForm, outcome: GoalOutcome | null): void {
  const repository = goalsRepository(userId)
  repository.write(applyGoalSave(repository.read(), form, outcome))
  const active = getActiveGoal(userId)
  evaluateGoalWarnings(userId, {
    targetWeightKg: active?.targetWeightKg ?? null,
    heightCm: getLatestMeasurement(userId)?.heightCm ?? null,
  })
}
