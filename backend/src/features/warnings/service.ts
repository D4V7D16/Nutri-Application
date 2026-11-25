import type { Database } from "../../shared/db/database.ts";
import { notFound } from "../../shared/http/errors.ts";
import { findWarning, listWarnings, markAllWarningsRead, markWarningRead } from "./repository.ts";
import type { Warning } from "./types.ts";

export interface WarningList {
  warnings: Warning[];
  unreadCount: number;
}

export function createWarningsService(database: Database) {
  const list = async (userId: number): Promise<WarningList> => {
    const warnings = await listWarnings(database.connection, userId);
    return { warnings, unreadCount: warnings.filter((warning) => warning.readAt === null).length };
  };

  const markRead = async (userId: number, warningId: number): Promise<Warning> => {
    await markWarningRead(database.connection, userId, warningId);
    const warning = await findWarning(database.connection, userId, warningId);
    if (!warning) throw notFound("No encontramos ese aviso");
    return warning;
  };

  const markAllRead = async (userId: number): Promise<WarningList> => {
    await markAllWarningsRead(database.connection, userId);
    return list(userId);
  };

  return { list, markRead, markAllRead };
}

export type WarningsService = ReturnType<typeof createWarningsService>;
