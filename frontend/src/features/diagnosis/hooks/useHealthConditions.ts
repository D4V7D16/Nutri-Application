import { useRepositoryValue } from '@/shared/storage'
import {
  conditionsRepository,
  deleteCondition,
  healthSetupRepository,
  saveCondition,
  setNoConditionsDeclared,
} from '../services/conditionsService'
import type { HealthCondition } from '../types'

export function useHealthConditions(userId: string) {
  const conditions = useRepositoryValue(conditionsRepository(userId))
  const { noConditionsDeclared } = useRepositoryValue(healthSetupRepository(userId))

  return {
    conditions,
    noConditionsDeclared,
    saveCondition: (condition: HealthCondition) => saveCondition(userId, condition),
    deleteCondition: (conditionId: string) => deleteCondition(userId, conditionId),
    setNoConditionsDeclared: (value: boolean) => setNoConditionsDeclared(userId, value),
  }
}
