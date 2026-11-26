import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Queryable } from "../../shared/db/database.ts";
import { GOAL_STATUS, type Goal, type GoalFields, type GoalOutcome, type GoalStatus, type GoalType } from "./types.ts";

interface GoalRow extends RowDataPacket {
  id: number;
  type: GoalType;
  target_weight_kg: number | null;
  target_date: string | null;
  status: GoalStatus;
  created_at: Date;
}

const COLUMNS = "id, type, target_weight_kg, target_date, status, created_at";

function toGoal(row: GoalRow): Goal {
  return {
    id: String(row.id),
    type: row.type,
    targetWeightKg: row.target_weight_kg,
    targetDate: row.target_date,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

export async function listGoals(connection: Queryable, userId: number): Promise<Goal[]> {
  const [rows] = await connection.execute<GoalRow[]>(
    `select ${COLUMNS} from goals where user_id = ? order by created_at desc, id desc`,
    [userId],
  );
  return rows.map(toGoal);
}

export async function findActiveGoal(connection: Queryable, userId: number): Promise<Goal | null> {
  const [rows] = await connection.execute<GoalRow[]>(`select ${COLUMNS} from goals where user_id = ? and status = ?`, [
    userId,
    GOAL_STATUS.ACTIVE,
  ]);
  return rows[0] ? toGoal(rows[0]) : null;
}

export async function insertActiveGoal(connection: Queryable, userId: number, fields: GoalFields): Promise<void> {
  await connection.execute<ResultSetHeader>(
    "insert into goals (user_id, type, target_weight_kg, target_date, status) values (?, ?, ?, ?, ?)",
    [userId, fields.type, fields.targetWeightKg, fields.targetDate, GOAL_STATUS.ACTIVE],
  );
}

export async function updateGoal(connection: Queryable, userId: number, goalId: number, fields: GoalFields): Promise<void> {
  await connection.execute("update goals set target_weight_kg = ?, target_date = ? where id = ? and user_id = ?", [
    fields.targetWeightKg,
    fields.targetDate,
    goalId,
    userId,
  ]);
}

export async function closeGoal(connection: Queryable, userId: number, goalId: number, outcome: GoalOutcome): Promise<void> {
  await connection.execute("update goals set status = ? where id = ? and user_id = ?", [outcome, goalId, userId]);
}
