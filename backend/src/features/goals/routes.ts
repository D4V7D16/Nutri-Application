import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import { goalSchema } from "./schemas.ts";
import type { GoalsService } from "./service.ts";

export function createGoalsRouter(service: GoalsService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(await service.list(currentUserId(res)));
  });

  router.put("/active", async (req, res) => {
    const input = parseInput(goalSchema, req.body);
    res.json(await service.saveActive(currentUserId(res), input));
  });

  return router;
}
