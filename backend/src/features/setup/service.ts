import type { Database } from "../../shared/db/database.ts";
import { countConditions, readNoConditionsDeclared } from "../conditions/repository.ts";
import { findActiveGoal } from "../goals/repository.ts";
import { findLatestMeasurement } from "../measurements/repository.ts";
import { computeSetupStatus, type SetupStatus } from "./setupStatus.ts";

export function createSetupService({ connection }: Pick<Database, "connection">) {
  const getStatus = async (userId: number): Promise<SetupStatus> => {
    const [conditionCount, noConditionsDeclared, measurement, goal] = await Promise.all([
      countConditions(connection, userId),
      readNoConditionsDeclared(connection, userId),
      findLatestMeasurement(connection, userId),
      findActiveGoal(connection, userId),
    ]);
    return computeSetupStatus({
      conditionCount,
      noConditionsDeclared,
      hasMeasurement: measurement !== null,
      hasActiveGoal: goal !== null,
    });
  };

  return { getStatus };
}

export type SetupService = ReturnType<typeof createSetupService>;
