import type { Database, Queryable } from "../../shared/db/database.ts";
import { notFound, type AppError } from "../../shared/http/errors.ts";
import { deletePantryItem, findPantryItem, insertPantryItem, listPantryItems, updatePantryItem } from "./repository.ts";
import type { PantryItem, PantryItemInput, PantryItemPatch } from "./types.ts";

function pantryItemNotFound(): AppError {
  return notFound("No encontramos ese alimento en tu despensa");
}

async function requirePantryItem(connection: Queryable, userId: number, itemId: number): Promise<PantryItem> {
  const item = await findPantryItem(connection, userId, itemId);
  if (!item) throw pantryItemNotFound();
  return item;
}

// HU-10: meal plans keep their own copy of each meal, so deleting a food never changes a saved plan.
export function createPantryService(database: Database) {
  const list = (userId: number): Promise<PantryItem[]> => listPantryItems(database.connection, userId);

  const create = (userId: number, input: PantryItemInput): Promise<PantryItem> =>
    database.transactionForUser(userId, async (connection) => {
      const itemId = await insertPantryItem(connection, userId, input);
      return requirePantryItem(connection, userId, itemId);
    });

  const update = (userId: number, itemId: number, patch: PantryItemPatch): Promise<PantryItem> =>
    database.transactionForUser(userId, async (connection) => {
      await requirePantryItem(connection, userId, itemId);
      await updatePantryItem(connection, userId, itemId, patch);
      return requirePantryItem(connection, userId, itemId);
    });

  const remove = (userId: number, itemId: number): Promise<void> =>
    database.transactionForUser(userId, async (connection) => {
      if (!(await deletePantryItem(connection, userId, itemId))) throw pantryItemNotFound();
    });

  return { list, create, update, remove };
}

export type PantryService = ReturnType<typeof createPantryService>;
