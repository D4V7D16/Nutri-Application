import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import { parseIdOrNotFound } from "../../shared/lib/ids.ts";
import { pantryItemPatchSchema, pantryItemSchema } from "./schemas.ts";
import type { PantryService } from "./service.ts";

export function createPantryRouter(service: PantryService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json({ items: await service.list(currentUserId(res)) });
  });

  router.post("/", async (req, res) => {
    const input = parseInput(pantryItemSchema, req.body);
    res.status(201).json({ item: await service.create(currentUserId(res), input) });
  });

  router.put("/:id", async (req, res) => {
    const itemId = parseIdOrNotFound(req.params.id);
    const patch = parseInput(pantryItemPatchSchema, req.body);
    res.json({ item: await service.update(currentUserId(res), itemId, patch) });
  });

  router.delete("/:id", async (req, res) => {
    await service.remove(currentUserId(res), parseIdOrNotFound(req.params.id));
    res.status(204).end();
  });

  return router;
}
