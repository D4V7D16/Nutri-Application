import type { Database } from "../../shared/db/database.ts";
import type { Clock } from "../../shared/lib/dates.ts";
import { listConditions } from "../conditions/repository.ts";
import { findActiveGoal } from "../goals/repository.ts";
import { findLatestMeasurement } from "../measurements/repository.ts";
import { findCurrentRoutine, findRoutine, insertRoutine } from "./repository.ts";
import { buildRoutineDraft, toRoutineFacts } from "./routine.ts";
import type { Routine } from "./types.ts";

export function createRoutineService(database: Database, today: Clock) {
  const getCurrent = (userId: number): Promise<Routine | null> => findCurrentRoutine(database.connection, userId, today());

  // The routine and its exercises are saved together, exactly as generated.
  const generate = (userId: number): Promise<Routine> =>
    database.transactionForUser(userId, async (connection) => {
      const measurement = await findLatestMeasurement(connection, userId);
      const goal = await findActiveGoal(connection, userId);
      const conditions = await listConditions(connection, userId);
      const draft = buildRoutineDraft(toRoutineFacts(measurement, goal, conditions), today());
      const routineId = await insertRoutine(connection, userId, draft);
      const saved = await findRoutine(connection, userId, routineId);
      if (!saved) throw new Error(`Routine ${routineId} was not found after its insert`);
      return saved;
    });

  return { getCurrent, generate };
}

export type RoutineService = ReturnType<typeof createRoutineService>;
