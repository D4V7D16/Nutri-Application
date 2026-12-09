import type { Request, RequestHandler } from "express";
import { createRateLimiter, rateLimit } from "../../shared/auth/rateLimiter.ts";
import { normalizeEmail } from "./schemas.ts";

export const AUTH_ATTEMPT_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 } as const;
const MAX_KEY_EMAIL_LENGTH = 250;

// Keyed by route, client IP and the email being tried, read before validation so invalid bodies count too.
export function attemptKey(req: Request): string {
  const email: unknown = req.body?.email;
  const triedEmail = typeof email === "string" ? normalizeEmail(email).slice(0, MAX_KEY_EMAIL_LENGTH) : "";
  return [req.path, req.ip ?? "", triedEmail].join("|");
}

export function createAttemptLimit(now?: () => number): RequestHandler {
  return rateLimit(createRateLimiter({ ...AUTH_ATTEMPT_LIMIT, now }), attemptKey);
}
