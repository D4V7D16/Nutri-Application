import { type RequestHandler, Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import type { RoutineService } from "./service.ts";

const NO_ROUTINE_MESSAGE = "Aún no tienes una rutina activa.";

// The inputs of `/generate` (activity level, goal, conditions) come from the user's saved data, not from the body.
export function createRoutineRouter(service: RoutineService, generationLimit: RequestHandler): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    const routine = await service.getCurrent(currentUserId(res));
    res.json(routine ? { routine } : { routine: null, message: NO_ROUTINE_MESSAGE });
  });

  router.post("/generate", generationLimit, async (_req, res) => {
    res.status(201).json({ routine: await service.generate(currentUserId(res)) });
  });

  return router;
}
