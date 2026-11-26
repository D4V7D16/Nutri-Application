import type { Database, Queryable } from "../../shared/db/database.ts";
import { conflict, ERROR_CODE, notFound, type AppError } from "../../shared/http/errors.ts";
import { recordWarnings } from "../warnings/repository.ts";
import { evaluateConditionRules } from "../warnings/rules.ts";
import {
  countConditions,
  deleteCondition,
  findCondition,
  insertCondition,
  listConditions,
  readNoConditionsDeclared,
  updateCondition,
  writeNoConditionsDeclared,
} from "./repository.ts";
import type { HealthCondition, HealthConditionInput, HealthConditionList } from "./types.ts";

function conditionNotFound(): AppError {
  return notFound("No encontramos esa condición de salud");
}

async function requireCondition(connection: Queryable, userId: number, conditionId: number): Promise<HealthCondition> {
  const condition = await findCondition(connection, userId, conditionId);
  if (!condition) throw conditionNotFound();
  return condition;
}

// Every saved condition clears the "no conditions" declaration and evaluates the condition warnings.
async function finishSave(connection: Queryable, userId: number, input: HealthConditionInput): Promise<void> {
  await writeNoConditionsDeclared(connection, userId, false);
  await recordWarnings(connection, userId, evaluateConditionRules(input));
}

export function createConditionsService(database: Database) {
  const list = async (userId: number): Promise<HealthConditionList> => ({
    conditions: await listConditions(database.connection, userId),
    noConditionsDeclared: await readNoConditionsDeclared(database.connection, userId),
  });

  const create = (userId: number, input: HealthConditionInput): Promise<HealthCondition> =>
    database.transactionForUser(userId, async (connection) => {
      const conditionId = await insertCondition(connection, userId, input);
      await finishSave(connection, userId, input);
      return requireCondition(connection, userId, conditionId);
    });

  const update = (userId: number, conditionId: number, input: HealthConditionInput): Promise<HealthCondition> =>
    database.transactionForUser(userId, async (connection) => {
      await requireCondition(connection, userId, conditionId);
      await updateCondition(connection, userId, conditionId, input);
      await finishSave(connection, userId, input);
      return requireCondition(connection, userId, conditionId);
    });

  const remove = (userId: number, conditionId: number): Promise<void> =>
    database.transactionForUser(userId, async (connection) => {
      if (!(await deleteCondition(connection, userId, conditionId))) throw conditionNotFound();
    });

  const declare = (userId: number, noConditionsDeclared: boolean): Promise<void> =>
    database.transactionForUser(userId, async (connection) => {
      if (noConditionsDeclared && (await countConditions(connection, userId)) > 0) {
        throw conflict(ERROR_CODE.CONDITIONS_EXIST, "Elimina las condiciones registradas antes de indicar que no tienes ninguna");
      }
      await writeNoConditionsDeclared(connection, userId, noConditionsDeclared);
    });

  return { list, create, update, remove, declare };
}

export type ConditionsService = ReturnType<typeof createConditionsService>;
