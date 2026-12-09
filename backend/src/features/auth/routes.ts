import { Router, type RequestHandler } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import { deleteAccountSchema, loginSchema, registerSchema } from "./schemas.ts";
import type { AuthService } from "./service.ts";

// Mounted without authentication: only `/me` requires a token. Logout is client-side because tokens are stateless.
export function createAuthRouter(service: AuthService, authenticate: RequestHandler, limitAttempts: RequestHandler): Router {
  const router = Router();

  router.post("/register", limitAttempts, async (req, res) => {
    const input = parseInput(registerSchema, req.body);
    res.status(201).json(await service.register(input));
  });

  router.post("/login", limitAttempts, async (req, res) => {
    const input = parseInput(loginSchema, req.body);
    res.json(await service.login(input));
  });

  router.get("/me", authenticate, async (_req, res) => {
    res.json({ user: await service.me(currentUserId(res)) });
  });

  router.delete("/me", authenticate, async (req, res) => {
    const { password } = parseInput(deleteAccountSchema, req.body);
    await service.deleteAccount(currentUserId(res), password);
    res.status(204).end();
  });

  return router;
}
