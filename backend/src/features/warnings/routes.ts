import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseIdOrNotFound } from "../../shared/lib/ids.ts";
import type { WarningsService } from "./service.ts";

export function createWarningsRouter(service: WarningsService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(await service.list(currentUserId(res)));
  });

  router.patch("/read", async (_req, res) => {
    res.json(await service.markAllRead(currentUserId(res)));
  });

  router.patch("/:id/read", async (req, res) => {
    res.json(await service.markRead(currentUserId(res), parseIdOrNotFound(req.params.id)));
  });

  return router;
}
