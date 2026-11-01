import { useRequiredUser } from '@/features/auth'
import { useMeasurements } from '@/features/measurements'
import { computeSetupStatus } from '../lib/setupStatus'
import type { SetupStatus } from '../types'
import { useGoals } from './useGoals'
import { useHealthConditions } from './useHealthConditions'

// Completion of the three setup steps for the signed-in user; reactive to every save.
export function useSetupStatus(): SetupStatus {
  const user = useRequiredUser()
  const { conditions, noConditionsDeclared } = useHealthConditions(user.id)
  const { latest } = useMeasurements(user.id)
  const { active } = useGoals(user.id)

  return computeSetupStatus({
    conditionCount: conditions.length,
    noConditionsDeclared,
    hasMeasurement: latest !== null,
    hasActiveGoal: active !== null,
  })
}
