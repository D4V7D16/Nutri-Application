import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import type { SetupService } from "./service.ts";

export function createSetupRouter(service: SetupService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(await service.getStatus(currentUserId(res)));
  });

  return router;
}
