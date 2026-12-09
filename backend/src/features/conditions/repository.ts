import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Queryable } from "../../shared/db/database.ts";
import type { ConditionType, HealthCondition, HealthConditionInput, ProfessionalConfirmation, Severity } from "./types.ts";

interface ConditionRow extends RowDataPacket {
  id: number;
  type: ConditionType;
  description: string;
  severity: Severity | null;
  diagnosed_by_professional: ProfessionalConfirmation;
  under_treatment: number | null;
  notes: string;
  created_at: Date;
  updated_at: Date;
}

interface DeclarationRow extends RowDataPacket {
  no_conditions_declared: number;
}

interface CountRow extends RowDataPacket {
  total: number;
}

const COLUMNS =
  "id, type, description, severity, diagnosed_by_professional, under_treatment, notes, created_at, updated_at";

function toCondition(row: ConditionRow): HealthCondition {
  return {
    id: String(row.id),
    type: row.type,
    description: row.description,
    severity: row.severity,
    diagnosedByProfessional: row.diagnosed_by_professional,
    underTreatment: row.under_treatment === null ? null : row.under_treatment === 1,
    notes: row.notes,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function listConditions(connection: Queryable, userId: number): Promise<HealthCondition[]> {
  const [rows] = await connection.execute<ConditionRow[]>(
    `select ${COLUMNS} from health_conditions where user_id = ? order by created_at, id`,
    [userId],
  );
  return rows.map(toCondition);
}

export async function findCondition(connection: Queryable, userId: number, conditionId: number): Promise<HealthCondition | null> {
  const [rows] = await connection.execute<ConditionRow[]>(
    `select ${COLUMNS} from health_conditions where id = ? and user_id = ?`,
    [conditionId, userId],
  );
  return rows[0] ? toCondition(rows[0]) : null;
}

export async function countConditions(connection: Queryable, userId: number): Promise<number> {
  const [rows] = await connection.execute<CountRow[]>("select count(*) as total from health_conditions where user_id = ?", [userId]);
  return rows[0]?.total ?? 0;
}

export async function insertCondition(connection: Queryable, userId: number, input: HealthConditionInput): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    `insert into health_conditions
       (user_id, type, description, severity, diagnosed_by_professional, under_treatment, notes)
     values (?, ?, ?, ?, ?, ?, ?)`,
    [userId, input.type, input.description, input.severity, input.diagnosedByProfessional, input.underTreatment, input.notes],
  );
  return result.insertId;
}

export async function updateCondition(
  connection: Queryable,
  userId: number,
  conditionId: number,
  input: HealthConditionInput,
): Promise<void> {
  await connection.execute(
    `update health_conditions
        set type = ?, description = ?, severity = ?, diagnosed_by_professional = ?, under_treatment = ?, notes = ?,
            updated_at = current_timestamp
      where id = ? and user_id = ?`,
    [
      input.type,
      input.description,
      input.severity,
      input.diagnosedByProfessional,
      input.underTreatment,
      input.notes,
      conditionId,
      userId,
    ],
  );
}

export async function deleteCondition(connection: Queryable, userId: number, conditionId: number): Promise<boolean> {
  const [result] = await connection.execute<ResultSetHeader>("delete from health_conditions where id = ? and user_id = ?", [
    conditionId,
    userId,
  ]);
  return result.affectedRows > 0;
}

export async function readNoConditionsDeclared(connection: Queryable, userId: number): Promise<boolean> {
  const [rows] = await connection.execute<DeclarationRow[]>("select no_conditions_declared from health_setups where user_id = ?", [
    userId,
  ]);
  return rows[0]?.no_conditions_declared === 1;
}

export async function writeNoConditionsDeclared(connection: Queryable, userId: number, declared: boolean): Promise<void> {
  await connection.execute(
    `insert into health_setups (user_id, no_conditions_declared) values (?, ?)
     on duplicate key update no_conditions_declared = ?`,
    [userId, declared, declared],
  );
}
