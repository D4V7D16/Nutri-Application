import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import { measurementSchema } from "./schemas.ts";
import type { MeasurementsService } from "./service.ts";

export function createMeasurementsRouter(service: MeasurementsService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json({ measurements: await service.list(currentUserId(res)) });
  });

  router.post("/", async (req, res) => {
    const input = parseInput(measurementSchema, req.body);
    res.status(201).json(await service.create(currentUserId(res), input));
  });

  return router;
}
