import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Queryable } from "../../shared/db/database.ts";
import type { PantryCategory, PantryItem, PantryItemInput, PantryItemPatch, PantryUnit } from "./types.ts";

interface PantryItemRow extends RowDataPacket {
  id: number;
  name: string;
  quantity: number;
  unit: PantryUnit;
  category: PantryCategory;
  updated_at: Date;
}

const COLUMNS = "id, name, quantity, unit, category, updated_at";

const COLUMN_BY_FIELD: Record<keyof PantryItemInput, string> = {
  name: "name",
  quantity: "quantity",
  unit: "unit",
  category: "category",
};

function toPantryItem(row: PantryItemRow): PantryItem {
  return {
    id: String(row.id),
    name: row.name,
    quantity: row.quantity,
    unit: row.unit,
    category: row.category,
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function listPantryItems(connection: Queryable, userId: number): Promise<PantryItem[]> {
  const [rows] = await connection.execute<PantryItemRow[]>(`select ${COLUMNS} from pantry_items where user_id = ? order by name, id`, [
    userId,
  ]);
  return rows.map(toPantryItem);
}

export async function findPantryItem(connection: Queryable, userId: number, itemId: number): Promise<PantryItem | null> {
  const [rows] = await connection.execute<PantryItemRow[]>(`select ${COLUMNS} from pantry_items where id = ? and user_id = ?`, [
    itemId,
    userId,
  ]);
  return rows[0] ? toPantryItem(rows[0]) : null;
}

export async function insertPantryItem(connection: Queryable, userId: number, input: PantryItemInput): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    "insert into pantry_items (user_id, name, quantity, unit, category) values (?, ?, ?, ?, ?)",
    [userId, input.name, input.quantity, input.unit, input.category],
  );
  return result.insertId;
}

// Only the fields present in the patch are written; column names come from a fixed map, never from the request.
export async function updatePantryItem(connection: Queryable, userId: number, itemId: number, patch: PantryItemPatch): Promise<void> {
  const entries = (Object.keys(COLUMN_BY_FIELD) as (keyof PantryItemInput)[]).flatMap((field) => {
    const value = patch[field];
    return value === undefined ? [] : [{ column: COLUMN_BY_FIELD[field], value }];
  });
  const assignments = [...entries.map(({ column }) => `${column} = ?`), "updated_at = current_timestamp"].join(", ");
  await connection.execute(`update pantry_items set ${assignments} where id = ? and user_id = ?`, [
    ...entries.map(({ value }) => value),
    itemId,
    userId,
  ]);
}

export async function deletePantryItem(connection: Queryable, userId: number, itemId: number): Promise<boolean> {
  const [result] = await connection.execute<ResultSetHeader>("delete from pantry_items where id = ? and user_id = ?", [itemId, userId]);
  return result.affectedRows > 0;
}
