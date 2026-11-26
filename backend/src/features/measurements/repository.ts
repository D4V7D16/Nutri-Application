import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Queryable } from "../../shared/db/database.ts";
import type { ActivityLevel, Measurement, MeasurementDraft } from "./types.ts";

interface MeasurementRow extends RowDataPacket {
  id: number;
  weight_kg: number;
  height_cm: number;
  activity_level: ActivityLevel;
  measured_at: string;
  created_at: Date;
}

const COLUMNS = "id, weight_kg, height_cm, activity_level, measured_at, created_at";
const NEWEST_FIRST = "order by measured_at desc, id desc";

function toMeasurement(row: MeasurementRow): Measurement {
  return {
    id: String(row.id),
    weightKg: row.weight_kg,
    heightCm: row.height_cm,
    activityLevel: row.activity_level,
    measuredAt: row.measured_at,
    createdAt: row.created_at.toISOString(),
  };
}

export async function listMeasurements(connection: Queryable, userId: number): Promise<Measurement[]> {
  const [rows] = await connection.execute<MeasurementRow[]>(
    `select ${COLUMNS} from measurements where user_id = ? ${NEWEST_FIRST}`,
    [userId],
  );
  return rows.map(toMeasurement);
}

export async function findLatestMeasurement(connection: Queryable, userId: number): Promise<Measurement | null> {
  const [rows] = await connection.execute<MeasurementRow[]>(
    `select ${COLUMNS} from measurements where user_id = ? ${NEWEST_FIRST} limit 1`,
    [userId],
  );
  return rows[0] ? toMeasurement(rows[0]) : null;
}

export async function findMeasurement(connection: Queryable, userId: number, measurementId: number): Promise<Measurement | null> {
  const [rows] = await connection.execute<MeasurementRow[]>(`select ${COLUMNS} from measurements where id = ? and user_id = ?`, [
    measurementId,
    userId,
  ]);
  return rows[0] ? toMeasurement(rows[0]) : null;
}

// The measurement right before the given one in time, used to compare weight changes.
export async function findPreviousMeasurement(
  connection: Queryable,
  userId: number,
  measurementId: number,
  measuredAt: string,
): Promise<Measurement | null> {
  const [rows] = await connection.execute<MeasurementRow[]>(
    `select ${COLUMNS} from measurements where user_id = ? and id <> ? and measured_at <= ? ${NEWEST_FIRST} limit 1`,
    [userId, measurementId, measuredAt],
  );
  return rows[0] ? toMeasurement(rows[0]) : null;
}

export async function insertMeasurement(connection: Queryable, userId: number, draft: MeasurementDraft): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    "insert into measurements (user_id, weight_kg, height_cm, activity_level, measured_at) values (?, ?, ?, ?, ?)",
    [userId, draft.weightKg, draft.heightCm, draft.activityLevel, draft.measuredAt],
  );
  return result.insertId;
}
