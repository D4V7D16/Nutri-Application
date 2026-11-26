import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Queryable } from "../../shared/db/database.ts";
import type { Warning, WarningDraft } from "./types.ts";

interface WarningRow extends RowDataPacket {
  id: number;
  rule_code: string;
  message: string;
  recommends_professional: number;
  read_at: Date | null;
  created_at: Date;
}

const COLUMNS = "id, rule_code, message, recommends_professional, read_at, created_at";

function toWarning(row: WarningRow): Warning {
  return {
    id: String(row.id),
    ruleCode: row.rule_code,
    message: row.message,
    suggestsProfessional: row.recommends_professional === 1,
    readAt: row.read_at?.toISOString() ?? null,
    createdAt: row.created_at.toISOString(),
  };
}

// The unread unique index turns a repeated warning into a no-op instead of a duplicate.
async function insertWarning(connection: Queryable, userId: number, draft: WarningDraft): Promise<void> {
  await connection.execute(
    `insert into warnings (user_id, rule_code, dedupe_key, message, recommends_professional)
     values (?, ?, ?, ?, ?)
     on duplicate key update id = id`,
    [userId, draft.ruleCode, draft.dedupeKey, draft.message, draft.suggestsProfessional],
  );
}

export async function recordWarnings(connection: Queryable, userId: number, drafts: readonly WarningDraft[]): Promise<void> {
  for (const draft of drafts) await insertWarning(connection, userId, draft);
}

export async function listWarnings(connection: Queryable, userId: number): Promise<Warning[]> {
  const [rows] = await connection.execute<WarningRow[]>(
    `select ${COLUMNS} from warnings where user_id = ? order by created_at desc, id desc`,
    [userId],
  );
  return rows.map(toWarning);
}

export async function findWarning(connection: Queryable, userId: number, warningId: number): Promise<Warning | null> {
  const [rows] = await connection.execute<WarningRow[]>(`select ${COLUMNS} from warnings where id = ? and user_id = ?`, [
    warningId,
    userId,
  ]);
  return rows[0] ? toWarning(rows[0]) : null;
}

export async function markWarningRead(connection: Queryable, userId: number, warningId: number): Promise<void> {
  await connection.execute("update warnings set read_at = current_timestamp where id = ? and user_id = ? and read_at is null", [
    warningId,
    userId,
  ]);
}

export async function markAllWarningsRead(connection: Queryable, userId: number): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    "update warnings set read_at = current_timestamp where user_id = ? and read_at is null",
    [userId],
  );
  return result.affectedRows;
}
