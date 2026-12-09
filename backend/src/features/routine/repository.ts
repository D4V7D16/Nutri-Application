import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { GenerationMode } from "../../shared/ai/aiClient.ts";
import type { Queryable } from "../../shared/db/database.ts";
import type { Routine, RoutineDraft, RoutineLevel } from "./types.ts";

interface RoutineRow extends RowDataPacket {
  id: number;
  level: RoutineLevel;
  start_date: string;
  end_date: string;
  generation_mode: GenerationMode;
  created_at: Date;
}

interface ExerciseRow extends RowDataPacket {
  id: number;
  day_number: number;
  name: string;
  sets: number | null;
  reps: number | null;
  duration_seconds: number | null;
}

const COLUMNS = "id, level, start_date, end_date, generation_mode, created_at";

// Exercises are read by routine id, so an older routine that overlaps never mixes in.
async function withExercises(connection: Queryable, row: RoutineRow): Promise<Routine> {
  const [exercises] = await connection.execute<ExerciseRow[]>(
    "select id, day_number, name, sets, reps, duration_seconds from routine_exercises where routine_id = ? order by day_number, id",
    [row.id],
  );
  return {
    id: String(row.id),
    level: row.level,
    startDate: row.start_date,
    endDate: row.end_date,
    generationMode: row.generation_mode,
    createdAt: row.created_at.toISOString(),
    exercises: exercises.map((exercise) => ({
      id: String(exercise.id),
      dayNumber: exercise.day_number,
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      durationSeconds: exercise.duration_seconds,
    })),
  };
}

// The newest routine whose week has not ended yet.
export async function findCurrentRoutine(connection: Queryable, userId: number, today: string): Promise<Routine | null> {
  const [rows] = await connection.execute<RoutineRow[]>(
    `select ${COLUMNS} from routines where user_id = ? and end_date >= ? order by created_at desc, id desc limit 1`,
    [userId, today],
  );
  return rows[0] ? withExercises(connection, rows[0]) : null;
}

export async function findRoutine(connection: Queryable, userId: number, routineId: number): Promise<Routine | null> {
  const [rows] = await connection.execute<RoutineRow[]>(`select ${COLUMNS} from routines where id = ? and user_id = ?`, [
    routineId,
    userId,
  ]);
  return rows[0] ? withExercises(connection, rows[0]) : null;
}

export async function insertRoutine(connection: Queryable, userId: number, draft: RoutineDraft): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    "insert into routines (user_id, level, start_date, end_date, generation_mode, ai_model) values (?, ?, ?, ?, ?, ?)",
    [userId, draft.level, draft.startDate, draft.endDate, draft.generationMode, draft.aiModel],
  );
  for (const exercise of draft.exercises) {
    await connection.execute(
      "insert into routine_exercises (routine_id, day_number, name, sets, reps, duration_seconds) values (?, ?, ?, ?, ?, ?)",
      [result.insertId, exercise.dayNumber, exercise.name, exercise.sets, exercise.reps, exercise.durationSeconds],
    );
  }
  return result.insertId;
}
