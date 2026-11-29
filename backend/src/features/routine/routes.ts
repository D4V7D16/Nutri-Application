import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import type { RoutineService } from "./service.ts";

export function createRoutineRouter(service: RoutineService): Router {
  const router = Router();

  // HU-14: Consultar rutina vigente
  router.get("/", async (_req, res) => {
    const routine = await service.getCurrent(currentUserId(res));
    if (!routine) {
      res.json({ routine: null, message: "Aún no tienes una rutina activa." });
      return;
    }
    res.json({ routine });
  });

  // HU-13: Generar rutina de ejercicios
  router.post("/generate", async (req, res) => {
    const { activityLevel } = req.body;
    if (!activityLevel) {
      res.status(400).json({ error: "activityLevel es requerido" });
      return;
    }
    const routine = await service.generate(currentUserId(res), activityLevel);
    res.status(201).json({ routine });
  });

  return router;
}
