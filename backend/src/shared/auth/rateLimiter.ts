import type { Request, RequestHandler, Response } from "express";
import { tooManyRequests } from "../http/errors.ts";

const DEFAULT_MAX_KEYS = 10_000;
const MS_PER_SECOND = 1000;

export interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  maxKeys?: number;
  now?: () => number;
}

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface Window {
  count: number;
  resetAt: number;
}

export type RateLimiter = ReturnType<typeof createRateLimiter>;

// Fixed window per key, kept in this process only: each instance of the API counts on its own.
export function createRateLimiter({ limit, windowMs, maxKeys = DEFAULT_MAX_KEYS, now = Date.now }: RateLimiterOptions) {
  const windows = new Map<string, Window>();

  const removeExpired = (at: number): void => {
    for (const [key, window] of windows) {
      if (window.resetAt <= at) windows.delete(key);
    }
  };

  const makeRoom = (at: number): void => {
    if (windows.size < maxKeys) return;
    removeExpired(at);
    const oldestKey = windows.size >= maxKeys ? windows.keys().next().value : undefined;
    if (oldestKey !== undefined) windows.delete(oldestKey);
  };

  const openWindow = (key: string, at: number): Window => {
    windows.delete(key);
    makeRoom(at);
    const window = { count: 0, resetAt: at + windowMs };
    windows.set(key, window);
    return window;
  };

  const consume = (key: string): RateLimitDecision => {
    const at = now();
    const current = windows.get(key);
    const window = current && current.resetAt > at ? current : openWindow(key, at);
    window.count += 1;
    if (window.count <= limit) return { allowed: true, retryAfterSeconds: 0 };
    return { allowed: false, retryAfterSeconds: Math.ceil((window.resetAt - at) / MS_PER_SECOND) };
  };

  const reset = (key: string): void => {
    windows.delete(key);
  };

  return { consume, reset, size: () => windows.size };
}

export function rateLimit(limiter: RateLimiter, keyOf: (req: Request, res: Response) => string): RequestHandler {
  return (req, res, next) => {
    const { allowed, retryAfterSeconds } = limiter.consume(keyOf(req, res));
    if (!allowed) {
      res.set("Retry-After", String(retryAfterSeconds));
      throw tooManyRequests();
    }
    next();
  };
}
