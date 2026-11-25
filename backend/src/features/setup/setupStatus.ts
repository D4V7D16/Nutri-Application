export interface SetupFacts {
  conditionCount: number;
  noConditionsDeclared: boolean;
  hasMeasurement: boolean;
  hasActiveGoal: boolean;
}

export interface SetupStatus {
  conditions: boolean;
  measurement: boolean;
  goal: boolean;
  isComplete: boolean;
}

export function computeSetupStatus(facts: SetupFacts): SetupStatus {
  const conditions = facts.conditionCount > 0 || facts.noConditionsDeclared;
  return {
    conditions,
    measurement: facts.hasMeasurement,
    goal: facts.hasActiveGoal,
    isComplete: conditions && facts.hasMeasurement && facts.hasActiveGoal,
  };
}
