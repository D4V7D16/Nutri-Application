import express, { type Express } from "express";
import { createAuthLimits } from "./features/auth/attemptLimit.ts";
import { createAuthRouter } from "./features/auth/routes.ts";
import { createAuthService } from "./features/auth/service.ts";
import { createConditionsRouter } from "./features/conditions/routes.ts";
import { createConditionsService } from "./features/conditions/service.ts";
import { createGoalsRouter } from "./features/goals/routes.ts";
import { createGoalsService } from "./features/goals/service.ts";
import { createMealPlansRouter } from "./features/mealPlans/routes.ts";
import { createMealPlansService } from "./features/mealPlans/service.ts";
import { createMeasurementsRouter } from "./features/measurements/routes.ts";
import { createMeasurementsService } from "./features/measurements/service.ts";
import { createPantryRouter } from "./features/pantry/routes.ts";
import { createPantryService } from "./features/pantry/service.ts";
import { createProfileRouter } from "./features/profile/routes.ts";
import { createProfileService } from "./features/profile/service.ts";
import { createRoutineRouter } from "./features/routine/routes.ts";
import { createRoutineService } from "./features/routine/service.ts";
import { createSetupRouter } from "./features/setup/routes.ts";
import { createSetupService } from "./features/setup/service.ts";
import { createWarningsRouter } from "./features/warnings/routes.ts";
import { createWarningsService } from "./features/warnings/service.ts";
import { createAuthMiddleware } from "./shared/auth/authMiddleware.ts";
import type { AiClient } from "./shared/ai/aiClient.ts";
import { createGenerationLimit } from "./shared/ai/generationLimit.ts";
import type { Database } from "./shared/db/database.ts";
import { createCors } from "./shared/http/cors.ts";
import { handleErrors, handleUnknownRoute } from "./shared/http/errorMiddleware.ts";
import type { Clock } from "./shared/lib/dates.ts";
import type { Mailer } from "./shared/mail/mailer.ts";

export interface AppDependencies {
  database: Database;
  jwtSecret: string;
  today: Clock;
  ai: AiClient | null;
  mailer: Mailer;
  appUrl: string;
  trustProxy?: boolean | number;
}

// Authentication is attached per protected route so other features can add public endpoints.
export function createApp({ database, jwtSecret, today, ai, mailer, appUrl, trustProxy }: AppDependencies): Express {
  const app = express();
  const authenticate = createAuthMiddleware(database, jwtSecret);

  if (trustProxy !== undefined) app.set("trust proxy", trustProxy);
  app.disable("x-powered-by");
  app.use(createCors(appUrl));
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", createAuthRouter(createAuthService(database, { jwtSecret, mailer, appUrl }), authenticate, createAuthLimits()));
  app.use("/api/profile", authenticate, createProfileRouter(createProfileService(database, today)));
  app.use("/api/health-conditions", authenticate, createConditionsRouter(createConditionsService(database)));
  app.use("/api/measurements", authenticate, createMeasurementsRouter(createMeasurementsService(database, today)));
  app.use("/api/goals", authenticate, createGoalsRouter(createGoalsService(database, today)));
  app.use("/api/setup-status", authenticate, createSetupRouter(createSetupService(database)));
  app.use("/api/warnings", authenticate, createWarningsRouter(createWarningsService(database)));
  app.use("/api/routine", authenticate, createRoutineRouter(createRoutineService(database, today, ai), createGenerationLimit()));
  app.use("/api/pantry", authenticate, createPantryRouter(createPantryService(database)));
  app.use("/api/meal-plans", authenticate, createMealPlansRouter(createMealPlansService(database, today, ai), createGenerationLimit()));

  app.use(handleUnknownRoute);
  app.use(handleErrors);
  return app;
}
