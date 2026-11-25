export const GOAL_TYPE = {
  LOSE_WEIGHT: "lose_weight",
  MAINTAIN: "maintain",
  GAIN_MUSCLE: "gain_muscle",
} as const;

export type GoalType = (typeof GOAL_TYPE)[keyof typeof GOAL_TYPE];

export const GOAL_STATUS = {
  ACTIVE: "active",
  ACHIEVED: "achieved",
  ABANDONED: "abandoned",
} as const;

export type GoalStatus = (typeof GOAL_STATUS)[keyof typeof GOAL_STATUS];

export type GoalOutcome = Exclude<GoalStatus, "active">;

export interface GoalFields {
  type: GoalType;
  targetWeightKg: number | null;
  targetDate: string | null;
}

export interface GoalInput extends GoalFields {
  previousOutcome: GoalOutcome | null;
}

export interface Goal extends GoalFields {
  id: string;
  status: GoalStatus;
  createdAt: string;
}

export interface GoalList {
  active: Goal | null;
  history: Goal[];
}
