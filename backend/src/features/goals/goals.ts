import { badRequest, conflict, ERROR_CODE } from "../../shared/http/errors.ts";
import { GOAL_TYPE, type Goal, type GoalInput, type GoalOutcome } from "./types.ts";

export const GOAL_SAVE_ACTION = {
  CREATE: "create",
  UPDATE: "update",
  REPLACE: "replace",
} as const;

interface CreateGoal {
  action: typeof GOAL_SAVE_ACTION.CREATE;
}

interface UpdateGoal {
  action: typeof GOAL_SAVE_ACTION.UPDATE;
  goalId: number;
}

interface ReplaceGoal {
  action: typeof GOAL_SAVE_ACTION.REPLACE;
  goalId: number;
  outcome: GoalOutcome;
}

export type GoalSavePlan = CreateGoal | UpdateGoal | ReplaceGoal;

function assertTargetMatchesType({ type, targetWeightKg }: GoalInput, currentWeightKg: number): void {
  if (targetWeightKg === null) return;
  if (type === GOAL_TYPE.LOSE_WEIGHT && targetWeightKg >= currentWeightKg) {
    throw badRequest(ERROR_CODE.TARGET_NOT_BELOW, "Para bajar de peso, el peso objetivo debe ser menor a tu peso actual");
  }
  if (type === GOAL_TYPE.GAIN_MUSCLE && targetWeightKg <= currentWeightKg) {
    throw badRequest(ERROR_CODE.TARGET_NOT_ABOVE, "Para ganar masa muscular, el peso objetivo debe ser mayor a tu peso actual");
  }
}

export function assertGoalIsValid(input: GoalInput, currentWeightKg: number | null, today: string): void {
  if (currentWeightKg === null) {
    throw conflict(ERROR_CODE.MEASUREMENT_REQUIRED, "Primero registra tu medición base");
  }
  assertTargetMatchesType(input, currentWeightKg);
  if (input.targetDate !== null && input.targetDate <= today) {
    throw badRequest(ERROR_CODE.DATE_NOT_FUTURE, "La fecha objetivo debe ser posterior a hoy");
  }
}

// An outcome closes the active goal; without one, only a same-type edit is allowed.
export function planGoalSave(active: Goal | null, input: GoalInput): GoalSavePlan {
  if (!active) return { action: GOAL_SAVE_ACTION.CREATE };
  const goalId = Number(active.id);
  if (input.previousOutcome) return { action: GOAL_SAVE_ACTION.REPLACE, goalId, outcome: input.previousOutcome };
  if (active.type === input.type) return { action: GOAL_SAVE_ACTION.UPDATE, goalId };
  throw conflict(ERROR_CODE.PREVIOUS_OUTCOME_REQUIRED, "Indica si cumpliste o dejaste tu objetivo anterior");
}
