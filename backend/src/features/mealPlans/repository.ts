import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { GenerationMode } from "../../shared/ai/aiClient.ts";
import type { Queryable } from "../../shared/db/database.ts";
import type { MealPlan, MealPlanDraft, MealPlanItem, MealType } from "./types.ts";

interface MealPlanRow extends RowDataPacket {
  id: number;
  start_date: string;
  end_date: string;
  generation_mode: GenerationMode;
  daily_kcal_target: number;
  created_at: Date;
}

interface MealPlanItemRow extends RowDataPacket {
  id: number;
  meal_plan_id: number;
  day_number: number;
  meal_type: MealType;
  description: string;
  estimated_kcal: number;
}

const PLAN_COLUMNS = "id, start_date, end_date, generation_mode, daily_kcal_target, created_at";
const ITEM_COLUMNS = "i.id, i.meal_plan_id, i.day_number, i.meal_type, i.description, i.estimated_kcal";
const NEWEST_FIRST = "order by created_at desc, id desc";

function toItem(row: MealPlanItemRow): MealPlanItem {
  return {
    id: String(row.id),
    dayNumber: row.day_number,
    mealType: row.meal_type,
    description: row.description,
    estimatedKcal: row.estimated_kcal,
  };
}

function toMealPlan(row: MealPlanRow, items: readonly MealPlanItemRow[]): MealPlan {
  return {
    id: String(row.id),
    startDate: row.start_date,
    endDate: row.end_date,
    createdAt: row.created_at.toISOString(),
    generationMode: row.generation_mode,
    dailyKcalTarget: row.daily_kcal_target,
    items: items.filter((item) => item.meal_plan_id === row.id).map(toItem),
  };
}

// Items are stored in planned order (by day, then meal), so the id keeps that order on read; one query serves every plan.
export async function listMealPlans(connection: Queryable, userId: number): Promise<MealPlan[]> {
  const [plans] = await connection.execute<MealPlanRow[]>(`select ${PLAN_COLUMNS} from meal_plans where user_id = ? ${NEWEST_FIRST}`, [userId]);
  if (plans.length === 0) return [];
  const [items] = await connection.execute<MealPlanItemRow[]>(
    `select ${ITEM_COLUMNS} from meal_plan_items i join meal_plans p on p.id = i.meal_plan_id
      where p.user_id = ? order by i.meal_plan_id, i.day_number, i.id`,
    [userId],
  );
  return plans.map((plan) => toMealPlan(plan, items));
}

export async function findMealPlan(connection: Queryable, userId: number, mealPlanId: number): Promise<MealPlan | null> {
  const [plans] = await connection.execute<MealPlanRow[]>(`select ${PLAN_COLUMNS} from meal_plans where id = ? and user_id = ?`, [
    mealPlanId,
    userId,
  ]);
  if (!plans[0]) return null;
  const [items] = await connection.execute<MealPlanItemRow[]>(
    `select ${ITEM_COLUMNS} from meal_plan_items i where i.meal_plan_id = ? order by i.day_number, i.id`,
    [mealPlanId],
  );
  return toMealPlan(plans[0], items);
}

// One multi-row insert keeps the planned order in the ids.
async function insertItems(connection: Queryable, mealPlanId: number, items: MealPlanDraft["items"]): Promise<void> {
  if (items.length === 0) return;
  const placeholders = items.map(() => "(?, ?, ?, ?, ?)").join(", ");
  await connection.execute(
    `insert into meal_plan_items (meal_plan_id, day_number, meal_type, description, estimated_kcal) values ${placeholders}`,
    items.flatMap((item) => [mealPlanId, item.dayNumber, item.mealType, item.description, item.estimatedKcal]),
  );
}

export async function insertMealPlan(connection: Queryable, userId: number, draft: MealPlanDraft): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    "insert into meal_plans (user_id, start_date, end_date, generation_mode, ai_model, daily_kcal_target) values (?, ?, ?, ?, ?, ?)",
    [userId, draft.startDate, draft.endDate, draft.generationMode, draft.aiModel, draft.dailyKcalTarget],
  );
  await insertItems(connection, result.insertId, draft.items);
  return result.insertId;
}
