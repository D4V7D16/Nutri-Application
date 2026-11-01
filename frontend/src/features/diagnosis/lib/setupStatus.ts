import { SETUP_TAB_ORDER } from '../constants'
import type { SetupStatus, SetupTab } from '../types'

interface SetupFacts {
  conditionCount: number
  noConditionsDeclared: boolean
  hasMeasurement: boolean
  hasActiveGoal: boolean
}

export function computeSetupStatus(facts: SetupFacts): SetupStatus {
  const conditions = facts.conditionCount > 0 || facts.noConditionsDeclared
  return {
    conditions,
    measurement: facts.hasMeasurement,
    goal: facts.hasActiveGoal,
    isComplete: conditions && facts.hasMeasurement && facts.hasActiveGoal,
  }
}

export function findFirstIncompleteTab(status: Pick<SetupStatus, SetupTab>): SetupTab | null {
  return SETUP_TAB_ORDER.find((tab) => !status[tab]) ?? null
}
