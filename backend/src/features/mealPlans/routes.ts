import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import { parseIdOrNotFound } from "../../shared/lib/ids.ts";
import { generateMealPlanSchema } from "./schemas.ts";
import type { MealPlansService } from "./service.ts";

// `/generate` is registered before `/:id`; measurement, goal, conditions and pantry come from saved data, not from the body.
export function createMealPlansRouter(service: MealPlansService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(await service.list(currentUserId(res)));
  });

  router.post("/generate", async (req, res) => {
    const personal = parseInput(generateMealPlanSchema, req.body);
    res.status(201).json({ plan: await service.generate(currentUserId(res), personal) });
  });

  router.get("/:id", async (req, res) => {
    res.json({ plan: await service.get(currentUserId(res), parseIdOrNotFound(req.params.id)) });
  });

  return router;
}
