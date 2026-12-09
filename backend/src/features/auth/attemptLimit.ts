import type { Request, RequestHandler } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { createRateLimiter, rateLimit } from "../../shared/auth/rateLimiter.ts";
import { normalizeEmail } from "./schemas.ts";

const WINDOW_MS = 15 * 60 * 1000;
export const AUTH_ATTEMPT_LIMIT = { limit: 10, windowMs: WINDOW_MS } as const;
export const AUTH_IP_LIMIT = { limit: 30, windowMs: WINDOW_MS } as const;
export const ACCOUNT_DELETION_LIMIT = { limit: 5, windowMs: WINDOW_MS } as const;
export const PASSWORD_RECOVERY_IP_LIMIT = { limit: 10, windowMs: WINDOW_MS } as const;
export const PASSWORD_RECOVERY_EMAIL_LIMIT = { limit: 3, windowMs: WINDOW_MS } as const;
const MAX_KEY_EMAIL_LENGTH = 250;

export interface AuthLimits {
  attempts: readonly [perIp: RequestHandler, perAccount: RequestHandler];
  clearAttempts: (req: Request) => void;
  accountDeletion: RequestHandler;
  passwordForgot: readonly [perIp: RequestHandler, perEmail: RequestHandler];
  passwordReset: RequestHandler;
}

function ipKey(req: Request): string {
  return [req.path, req.ip ?? ""].join("|");
}

// Read before validation so invalid bodies count too.
function triedEmail(req: Request): string {
  const email: unknown = req.body?.email;
  return typeof email === "string" ? normalizeEmail(email).slice(0, MAX_KEY_EMAIL_LENGTH) : "";
}

// Keyed by route, client IP and the email being tried.
export function attemptKey(req: Request): string {
  return [ipKey(req), triedEmail(req)].join("|");
}

// Keyed by email alone, so requests from many IPs cannot flood one inbox with recovery emails.
function recipientKey(req: Request): string {
  return [req.path, triedEmail(req)].join("|");
}

// The per-IP buckets run first and count every request, so rotating the email does not escape the throttle.
export function createAuthLimits(now?: () => number): AuthLimits {
  const perIp = createRateLimiter({ ...AUTH_IP_LIMIT, now });
  const perAccount = createRateLimiter({ ...AUTH_ATTEMPT_LIMIT, now });
  const deletions = createRateLimiter({ ...ACCOUNT_DELETION_LIMIT, now });
  const recoveryPerIp = createRateLimiter({ ...PASSWORD_RECOVERY_IP_LIMIT, now });
  const recoveryPerEmail = createRateLimiter({ ...PASSWORD_RECOVERY_EMAIL_LIMIT, now });
  return {
    attempts: [rateLimit(perIp, ipKey), rateLimit(perAccount, attemptKey)],
    clearAttempts: (req) => perAccount.reset(attemptKey(req)),
    accountDeletion: rateLimit(deletions, (_req, res) => String(currentUserId(res))),
    passwordForgot: [rateLimit(recoveryPerIp, ipKey), rateLimit(recoveryPerEmail, recipientKey)],
    passwordReset: rateLimit(recoveryPerIp, ipKey),
  };
}
