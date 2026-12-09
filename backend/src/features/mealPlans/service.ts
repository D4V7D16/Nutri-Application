import type { AiClient } from "../../shared/ai/aiClient.ts";
import type { Database, Queryable } from "../../shared/db/database.ts";
import { notFound } from "../../shared/http/errors.ts";
import type { Clock } from "../../shared/lib/dates.ts";
import { listConditions } from "../conditions/repository.ts";
import { findActiveGoal } from "../goals/repository.ts";
import { findLatestMeasurement } from "../measurements/repository.ts";
import { listPantryItems } from "../pantry/repository.ts";
import { findProfile } from "../profile/repository.ts";
import { draftMealPlan } from "./generation.ts";
import { toMealPlanContext } from "./mealPlan.ts";
import { findMealPlan, insertMealPlan, listMealPlans } from "./repository.ts";
import type { MealPlan, MealPlanContext, MealPlanList } from "./types.ts";

async function readMealPlanContext(connection: Queryable, userId: number, today: string): Promise<MealPlanContext> {
  const measurement = await findLatestMeasurement(connection, userId);
  const goal = await findActiveGoal(connection, userId);
  const conditions = await listConditions(connection, userId);
  const pantry = await listPantryItems(connection, userId);
  const profile = await findProfile(connection, userId);
  return toMealPlanContext({ measurement, goal, conditions, pantry, profile }, today);
}

// The current plan is the newest one whose week has not ended, the same rule as the routine.
function splitCurrent(plans: readonly MealPlan[], today: string): MealPlanList {
  const current = plans.find((plan) => plan.endDate >= today) ?? null;
  return { current, previous: plans.filter((plan) => plan !== current) };
}

export function createMealPlansService(database: Database, today: Clock, ai: AiClient | null) {
  const list = async (userId: number): Promise<MealPlanList> => splitCurrent(await listMealPlans(database.connection, userId), today());

  const get = async (userId: number, mealPlanId: number): Promise<MealPlan> => {
    const plan = await findMealPlan(database.connection, userId, mealPlanId);
    if (!plan) throw notFound("No encontramos ese plan de alimentación");
    return plan;
  };

  // The AI call runs outside the transaction because the user row stays locked until commit; the plan is saved as generated.
  const generate = async (userId: number): Promise<MealPlan> => {
    const startDate = today();
    const context = await readMealPlanContext(database.connection, userId, startDate);
    const draft = await draftMealPlan(ai, context, startDate);
    return database.transactionForUser(userId, async (connection) => {
      const mealPlanId = await insertMealPlan(connection, userId, draft);
      const saved = await findMealPlan(connection, userId, mealPlanId);
      if (!saved) throw new Error(`Meal plan ${mealPlanId} was not found after its insert`);
      return saved;
    });
  };

  return { list, get, generate };
}

export type MealPlansService = ReturnType<typeof createMealPlansService>;
