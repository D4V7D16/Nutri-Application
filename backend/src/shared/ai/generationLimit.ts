import type { RequestHandler } from "express";
import { currentUserId } from "../auth/authMiddleware.ts";
import { createRateLimiter, rateLimit } from "../auth/rateLimiter.ts";

export const AI_GENERATION_LIMIT = { limit: 6, windowMs: 60 * 60 * 1000 } as const;

// One bucket per user for each feature that creates one; every request counts, fallbacks included, because it bounds AI cost.
export function createGenerationLimit(now?: () => number): RequestHandler {
  return rateLimit(createRateLimiter({ ...AI_GENERATION_LIMIT, now }), (_req, res) => String(currentUserId(res)));
}
