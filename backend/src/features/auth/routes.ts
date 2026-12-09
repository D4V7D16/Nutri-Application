import { Router, type RequestHandler } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import type { AuthLimits } from "./attemptLimit.ts";
import { deleteAccountSchema, forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "./schemas.ts";
import type { AuthService } from "./service.ts";

// Mounted without authentication: only `/me` requires a token. Logout is client-side because tokens are stateless.
export function createAuthRouter(service: AuthService, authenticate: RequestHandler, limits: AuthLimits): Router {
  const router = Router();

  router.post("/register", ...limits.attempts, async (req, res) => {
    const input = parseInput(registerSchema, req.body);
    res.status(201).json(await service.register(input));
  });

  router.post("/login", ...limits.attempts, async (req, res) => {
    const input = parseInput(loginSchema, req.body);
    const session = await service.login(input);
    limits.clearAttempts(req);
    res.json(session);
  });

  router.post("/password/forgot", ...limits.passwordForgot, async (req, res) => {
    const { email } = parseInput(forgotPasswordSchema, req.body);
    await service.requestPasswordReset(email);
    res.status(202).json({});
  });

  router.post("/password/reset", limits.passwordReset, async (req, res) => {
    await service.resetPassword(parseInput(resetPasswordSchema, req.body));
    res.status(204).end();
  });

  router.get("/me", authenticate, async (_req, res) => {
    res.json({ user: await service.me(currentUserId(res)) });
  });

  router.delete("/me", authenticate, limits.accountDeletion, async (req, res) => {
    const { password } = parseInput(deleteAccountSchema, req.body);
    await service.deleteAccount(currentUserId(res), password);
    res.status(204).end();
  });

  return router;
}
