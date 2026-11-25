import type { Database } from "../../shared/db/database.ts";
import type { Clock } from "../../shared/lib/dates.ts";
import { recordWarnings } from "../warnings/repository.ts";
import { evaluateMeasurementRules } from "../warnings/rules.ts";
import { summarizeBmi, toMeasurementDraft } from "./measurements.ts";
import { findMeasurement, findPreviousMeasurement, insertMeasurement, listMeasurements } from "./repository.ts";
import type { MeasurementInput } from "./schemas.ts";
import type { Measurement, SavedMeasurement } from "./types.ts";

export function createMeasurementsService(database: Database, today: Clock) {
  const list = (userId: number): Promise<Measurement[]> => listMeasurements(database.connection, userId);

  // Appends a new measurement (history is never overwritten) and evaluates the measurement warnings.
  const create = (userId: number, input: MeasurementInput): Promise<SavedMeasurement> => {
    const draft = toMeasurementDraft(input, today());
    return database.transactionForUser(userId, async (connection) => {
      const measurementId = await insertMeasurement(connection, userId, draft);
      const previous = await findPreviousMeasurement(connection, userId, measurementId, draft.measuredAt);
      await recordWarnings(connection, userId, evaluateMeasurementRules({ current: draft, previous }));
      const saved = await findMeasurement(connection, userId, measurementId);
      if (!saved) throw new Error(`Measurement ${measurementId} was not found after its insert`);
      return { ...saved, bmi: summarizeBmi(saved) };
    });
  };

  return { list, create };
}

export type MeasurementsService = ReturnType<typeof createMeasurementsService>;
