import { createPool, type Pool, type PoolConnection, type PoolOptions, type RowDataPacket } from "mysql2/promise";
import { unauthorized } from "../http/errors.ts";

const DUPLICATE_ENTRY_CODE = "ER_DUP_ENTRY";

export type Queryable = Pick<Pool, "execute">;

export interface Database {
  readonly connection: Queryable;
  transactionForUser<T>(userId: number, work: (connection: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

// Locking the user row serializes that user's writes, so check-then-write rules are safe from races.
async function lockUser(connection: Queryable, userId: number): Promise<void> {
  const [rows] = await connection.execute<RowDataPacket[]>("select id from users where id = ? for update", [userId]);
  if (rows.length === 0) throw unauthorized();
}

// A connection whose rollback failed is discarded instead of going back to the pool.
async function rollbackAndRelease(connection: PoolConnection): Promise<void> {
  try {
    await connection.rollback();
    connection.release();
  } catch {
    connection.destroy();
  }
}

export function isDuplicateEntry(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === DUPLICATE_ENTRY_CODE;
}

export function createDatabase(options: PoolOptions): Database {
  const pool = createPool(options);
  pool.on("connection", (connection) => void connection.query("set time_zone = '+00:00'"));

  return {
    connection: pool,
    async transactionForUser(userId, work) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        await lockUser(connection, userId);
        const result = await work(connection);
        await connection.commit();
        connection.release();
        return result;
      } catch (error) {
        await rollbackAndRelease(connection);
        throw error;
      }
    },
    close: () => pool.end(),
  };
}
