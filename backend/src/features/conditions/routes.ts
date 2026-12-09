import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import { parseIdOrNotFound } from "../../shared/lib/ids.ts";
import { conditionSchema, declarationSchema } from "./schemas.ts";
import type { ConditionsService } from "./service.ts";

// `/declaration` is registered before `/:id` so it is not captured as an id.
export function createConditionsRouter(service: ConditionsService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(await service.list(currentUserId(res)));
  });

  router.post("/", async (req, res) => {
    const input = parseInput(conditionSchema, req.body);
    res.status(201).json(await service.create(currentUserId(res), input));
  });

  router.put("/declaration", async (req, res) => {
    const { noConditionsDeclared } = parseInput(declarationSchema, req.body);
    await service.declare(currentUserId(res), noConditionsDeclared);
    res.json({ noConditionsDeclared });
  });

  router.put("/:id", async (req, res) => {
    const conditionId = parseIdOrNotFound(req.params.id);
    const input = parseInput(conditionSchema, req.body);
    res.json(await service.update(currentUserId(res), conditionId, input));
  });

  router.delete("/:id", async (req, res) => {
    await service.remove(currentUserId(res), parseIdOrNotFound(req.params.id));
    res.status(204).end();
  });

  return router;
}
