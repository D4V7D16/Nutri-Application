import { isDuplicateEntry, type Database, type Queryable } from "../../shared/db/database.ts";
import { conflict, ERROR_CODE } from "../../shared/http/errors.ts";
import type { Clock } from "../../shared/lib/dates.ts";
import { findLatestMeasurement } from "../measurements/repository.ts";
import { recordWarnings } from "../warnings/repository.ts";
import { evaluateGoalRules } from "../warnings/rules.ts";
import { assertGoalIsValid, GOAL_SAVE_ACTION, planGoalSave, type GoalSavePlan } from "./goals.ts";
import { closeGoal, findActiveGoal, insertActiveGoal, listGoals, updateGoal } from "./repository.ts";
import { GOAL_STATUS, type Goal, type GoalInput, type GoalList } from "./types.ts";

async function insertOnlyActiveGoal(connection: Queryable, userId: number, input: GoalInput): Promise<void> {
  try {
    await insertActiveGoal(connection, userId, input);
  } catch (error) {
    if (isDuplicateEntry(error)) throw conflict(ERROR_CODE.ACTIVE_GOAL_EXISTS, "Ya tienes un objetivo activo");
    throw error;
  }
}

async function applyPlan(connection: Queryable, userId: number, plan: GoalSavePlan, input: GoalInput): Promise<void> {
  switch (plan.action) {
    case GOAL_SAVE_ACTION.UPDATE:
      return updateGoal(connection, userId, plan.goalId, input);
    case GOAL_SAVE_ACTION.REPLACE:
      await closeGoal(connection, userId, plan.goalId, plan.outcome);
      return insertOnlyActiveGoal(connection, userId, input);
    case GOAL_SAVE_ACTION.CREATE:
      return insertOnlyActiveGoal(connection, userId, input);
  }
}

export function createGoalsService(database: Database, today: Clock) {
  const list = async (userId: number): Promise<GoalList> => {
    const goals = await listGoals(database.connection, userId);
    return {
      active: goals.find((goal) => goal.status === GOAL_STATUS.ACTIVE) ?? null,
      history: goals.filter((goal) => goal.status !== GOAL_STATUS.ACTIVE),
    };
  };

  const saveActive = (userId: number, input: GoalInput): Promise<Goal> =>
    database.transactionForUser(userId, async (connection) => {
      const latest = await findLatestMeasurement(connection, userId);
      assertGoalIsValid(input, latest?.weightKg ?? null, today());
      await applyPlan(connection, userId, planGoalSave(await findActiveGoal(connection, userId), input), input);
      const drafts = evaluateGoalRules({ targetWeightKg: input.targetWeightKg, heightCm: latest?.heightCm ?? null });
      await recordWarnings(connection, userId, drafts);
      const saved = await findActiveGoal(connection, userId);
      if (!saved) throw new Error(`User ${userId} has no active goal after saving one`);
      return saved;
    });

  return { list, saveActive };
}

export type GoalsService = ReturnType<typeof createGoalsService>;
