import { type RequestHandler, Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseIdOrNotFound } from "../../shared/lib/ids.ts";
import type { MealPlansService } from "./service.ts";

// `/generate` is registered before `/:id`; every fact, the profile included, comes from saved data, not from the body.
export function createMealPlansRouter(service: MealPlansService, generationLimit: RequestHandler): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(await service.list(currentUserId(res)));
  });

  router.post("/generate", generationLimit, async (_req, res) => {
    res.status(201).json({ plan: await service.generate(currentUserId(res)) });
  });

  router.get("/:id", async (req, res) => {
    res.json({ plan: await service.get(currentUserId(res), parseIdOrNotFound(req.params.id)) });
  });

  return router;
}
