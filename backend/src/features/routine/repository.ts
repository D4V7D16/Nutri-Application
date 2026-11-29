import type { Queryable } from "../../shared/db/database.ts";
import type { Database } from "../../shared/db/database.ts";
import type { Routine, RoutineLevel } from "./types.ts";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";

export interface RoutineRepository {
  findActive(userId: number): Promise<Routine | null>;
  create(userId: number, level: RoutineLevel, startDate: string, endDate: string, exercises: Array<{ dayNumber: number; name: string; sets: number | null; reps: number | null; durationSeconds: number | null }>): Promise<Routine>;
}

export function createRoutineRepository(database: Database): RoutineRepository {
  return {
    async findActive(userId) {
      const [rows] = await database.connection.execute<RowDataPacket[]>(
        `SELECT r.id, r.level, r.start_date, r.end_date, r.created_at,
                e.id as ex_id, e.day_number, e.name, e.sets, e.reps, e.duration_seconds
         FROM routines r
         LEFT JOIN routine_exercises e ON e.routine_id = r.id
         WHERE r.user_id = ? AND r.end_date >= CURDATE()
         ORDER BY r.created_at DESC, e.day_number`,
        [userId]
      );
      if (!rows.length || !rows[0].id) return null;
      const r = rows[0];
      return {
        id: String(r.id),
        level: r.level,
        startDate: r.start_date,
        endDate: r.end_date,
        createdAt: r.created_at,
        exercises: rows.filter((x) => x.ex_id).map((x) => ({
          id: String(x.ex_id),
          dayNumber: x.day_number,
          name: x.name,
          sets: x.sets,
          reps: x.reps,
          durationSeconds: x.duration_seconds,
        })),
      };
    },

    async create(userId, level, startDate, endDate, exercises) {
      const [result] = await database.connection.execute<ResultSetHeader>(
        `INSERT INTO routines (user_id, level, start_date, end_date) VALUES (?, ?, ?, ?)`,
        [userId, level, startDate, endDate]
      );
      const routineId = result.insertId;
      for (const ex of exercises) {
        await database.connection.execute(
          `INSERT INTO routine_exercises (routine_id, day_number, name, sets, reps, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)`,
          [routineId, ex.dayNumber, ex.name, ex.sets, ex.reps, ex.durationSeconds]
        );
      }
      return this.findActive(userId) as Promise<Routine>;
    },
  };
}
