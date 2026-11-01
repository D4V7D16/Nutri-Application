import { evaluateConditionWarnings } from '@/features/warnings'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { upsertCondition } from '../lib/conditions'
import type { HealthCondition, HealthSetup } from '../types'

export const conditionsRepository = createUserScopedRepository<HealthCondition[]>(STORAGE_ENTITIES.healthConditions, () => [])

export const healthSetupRepository = createUserScopedRepository<HealthSetup>(STORAGE_ENTITIES.healthSetup, () => ({
  noConditionsDeclared: false,
}))

export function getHealthConditions(userId: string): HealthCondition[] {
  return conditionsRepository(userId).read()
}

// Saving a condition clears the "no conditions" declaration and evaluates the condition warnings.
export function saveCondition(userId: string, condition: HealthCondition): void {
  const repository = conditionsRepository(userId)
  repository.write(upsertCondition(repository.read(), condition))
  setNoConditionsDeclared(userId, false)
  evaluateConditionWarnings(userId, condition)
}

export function deleteCondition(userId: string, conditionId: string): void {
  const repository = conditionsRepository(userId)
  repository.write(repository.read().filter((condition) => condition.id !== conditionId))
}

export function setNoConditionsDeclared(userId: string, noConditionsDeclared: boolean): void {
  healthSetupRepository(userId).write({ noConditionsDeclared })
}
