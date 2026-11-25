import type { RequestHandler, Response } from "express";
import type { RowDataPacket } from "mysql2/promise";
import type { Database, Queryable } from "../db/database.ts";
import { unauthorized } from "../http/errors.ts";
import { verifyAccessToken } from "./accessToken.ts";

const BEARER_PATTERN = /^Bearer (\S+)$/i;

async function isActiveUser(connection: Queryable, userId: number): Promise<boolean> {
  const [rows] = await connection.execute<RowDataPacket[]>("select id from users where id = ? and is_active = true", [userId]);
  return rows.length > 0;
}

// A valid token is not enough: the account may have been deleted or deactivated after it was issued.
export function createAuthMiddleware(database: Database, jwtSecret: string): RequestHandler {
  return async (req, res, next) => {
    const token = BEARER_PATTERN.exec(req.get("authorization") ?? "")?.[1];
    const userId = token ? await verifyAccessToken(token, jwtSecret) : null;
    if (userId === null || !(await isActiveUser(database.connection, userId))) throw unauthorized();
    res.locals.userId = userId;
    next();
  };
}

export function currentUserId(res: Response): number {
  const userId: unknown = res.locals.userId;
  if (typeof userId !== "number") throw unauthorized();
  return userId;
}
