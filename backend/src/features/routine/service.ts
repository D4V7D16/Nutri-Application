import type { AiClient } from "../../shared/ai/aiClient.ts";
import type { Database, Queryable } from "../../shared/db/database.ts";
import type { Clock } from "../../shared/lib/dates.ts";
import { listConditions } from "../conditions/repository.ts";
import { findActiveGoal } from "../goals/repository.ts";
import { findLatestMeasurement } from "../measurements/repository.ts";
import { findProfile } from "../profile/repository.ts";
import { draftRoutine } from "./generation.ts";
import { findCurrentRoutine, findRoutine, insertRoutine } from "./repository.ts";
import { toRoutineContext } from "./routine.ts";
import type { Routine, RoutineContext } from "./types.ts";

async function readRoutineContext(connection: Queryable, userId: number, today: string): Promise<RoutineContext> {
  const measurement = await findLatestMeasurement(connection, userId);
  const goal = await findActiveGoal(connection, userId);
  const conditions = await listConditions(connection, userId);
  const profile = await findProfile(connection, userId);
  return toRoutineContext(measurement, goal, conditions, profile, today);
}

export function createRoutineService(database: Database, today: Clock, ai: AiClient | null) {
  const getCurrent = (userId: number): Promise<Routine | null> => findCurrentRoutine(database.connection, userId, today());

  // The AI call runs outside the transaction because the user row stays locked until commit; the result is saved as generated.
  const generate = async (userId: number): Promise<Routine> => {
    const startDate = today();
    const context = await readRoutineContext(database.connection, userId, startDate);
    const draft = await draftRoutine(ai, context, startDate);
    return database.transactionForUser(userId, async (connection) => {
      const routineId = await insertRoutine(connection, userId, draft);
      const saved = await findRoutine(connection, userId, routineId);
      if (!saved) throw new Error(`Routine ${routineId} was not found after its insert`);
      return saved;
    });
  };

  return { getCurrent, generate };
}

export type RoutineService = ReturnType<typeof createRoutineService>;
