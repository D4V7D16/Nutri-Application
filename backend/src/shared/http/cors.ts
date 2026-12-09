import type { RequestHandler } from "express";

const PREFLIGHT_HEADERS = {
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Max-Age": "600",
} as const;

// Grants CORS only to the frontend origin; auth is a Bearer token, so credentials are never allowed.
export function createCors(allowedOrigin: string): RequestHandler {
  return (req, res, next) => {
    res.vary("Origin");
    const allowed = req.headers.origin === allowedOrigin;
    if (allowed) {
      res.set("Access-Control-Allow-Origin", allowedOrigin);
      res.set("Access-Control-Expose-Headers", "Retry-After");
    }
    if (req.method !== "OPTIONS") return next();
    if (allowed) res.set(PREFLIGHT_HEADERS);
    res.sendStatus(204);
  };
}
