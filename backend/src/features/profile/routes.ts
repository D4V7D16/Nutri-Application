import { Router } from "express";
import { currentUserId } from "../../shared/auth/authMiddleware.ts";
import { parseInput } from "../../shared/http/validation.ts";
import { profileSchema } from "./schemas.ts";
import type { ProfileService } from "./service.ts";

export function createProfileRouter(service: ProfileService): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json({ profile: await service.get(currentUserId(res)) });
  });

  router.put("/", async (req, res) => {
    const input = parseInput(profileSchema, req.body);
    res.json({ profile: await service.save(currentUserId(res), input) });
  });

  return router;
}
