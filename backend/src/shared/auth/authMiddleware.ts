import type { RequestHandler, Response } from "express";
import type { RowDataPacket } from "mysql2/promise";
import type { Database, Queryable } from "../db/database.ts";
import { unauthorized } from "../http/errors.ts";
import { type AccessTokenClaims, verifyAccessToken } from "./accessToken.ts";

const BEARER_PATTERN = /^Bearer (\S+)$/i;

// Both sides are whole seconds, so a login in the same second as a password change keeps working.
async function isSessionValid(connection: Queryable, { userId, issuedAtSeconds }: AccessTokenClaims): Promise<boolean> {
  const [rows] = await connection.execute<RowDataPacket[]>(
    "select id from users where id = ? and is_active = true and (password_changed_at is null or unix_timestamp(password_changed_at) <= ?)",
    [userId, issuedAtSeconds],
  );
  return rows.length > 0;
}

// A valid token is not enough: the account may have been deleted, deactivated or had its password reset after it was issued.
export function createAuthMiddleware(database: Database, jwtSecret: string): RequestHandler {
  return async (req, res, next) => {
    const token = BEARER_PATTERN.exec(req.get("authorization") ?? "")?.[1];
    const claims = token ? await verifyAccessToken(token, jwtSecret) : null;
    if (claims === null || !(await isSessionValid(database.connection, claims))) throw unauthorized();
    res.locals.userId = claims.userId;
    next();
  };
}

export function currentUserId(res: Response): number {
  const userId: unknown = res.locals.userId;
  if (typeof userId !== "number") throw unauthorized();
  return userId;
}
