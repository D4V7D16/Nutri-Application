import type { Request, RequestHandler } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { createRateLimiter, rateLimit } from "../../shared/auth/rateLimiter.ts";
import { normalizeEmail } from "./schemas.ts";

const WINDOW_MS = 15 * 60 * 1000;
export const AUTH_ATTEMPT_LIMIT = { limit: 10, windowMs: WINDOW_MS } as const;
export const AUTH_IP_LIMIT = { limit: 30, windowMs: WINDOW_MS } as const;
export const ACCOUNT_DELETION_LIMIT = { limit: 5, windowMs: WINDOW_MS } as const;
const MAX_KEY_EMAIL_LENGTH = 250;

export interface AuthLimits {
  attempts: readonly [perIp: RequestHandler, perAccount: RequestHandler];
  clearAttempts: (req: Request) => void;
  accountDeletion: RequestHandler;
}

function ipKey(req: Request): string {
  return [req.path, req.ip ?? ""].join("|");
}

// Keyed by route, client IP and the email being tried, read before validation so invalid bodies count too.
export function attemptKey(req: Request): string {
  const email: unknown = req.body?.email;
  const triedEmail = typeof email === "string" ? normalizeEmail(email).slice(0, MAX_KEY_EMAIL_LENGTH) : "";
  return [ipKey(req), triedEmail].join("|");
}

// The per-IP bucket runs first and counts every request, so rotating the email does not escape the throttle.
export function createAuthLimits(now?: () => number): AuthLimits {
  const perIp = createRateLimiter({ ...AUTH_IP_LIMIT, now });
  const perAccount = createRateLimiter({ ...AUTH_ATTEMPT_LIMIT, now });
  const deletions = createRateLimiter({ ...ACCOUNT_DELETION_LIMIT, now });
  return {
    attempts: [rateLimit(perIp, ipKey), rateLimit(perAccount, attemptKey)],
    clearAttempts: (req) => perAccount.reset(attemptKey(req)),
    accountDeletion: rateLimit(deletions, (_req, res) => String(currentUserId(res))),
  };
}
