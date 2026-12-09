import { createApp } from "./app.ts";
import { type Env, loadEnv } from "./config/env.ts";
import type { AiClient } from "./shared/ai/aiClient.ts";
import { createAiClientFromKey } from "./shared/ai/anthropicClient.ts";
import { toPoolOptions } from "./shared/db/connectionOptions.ts";
import { createDatabase } from "./shared/db/database.ts";
import { createClock } from "./shared/lib/dates.ts";

const SHUTDOWN_SIGNALS = ["SIGINT", "SIGTERM"] as const;

// Without a key the app still works: plans and routines come from the deterministic generators.
function createAiClient(env: Env): AiClient | null {
  if (!env.API_KEY) {
    console.warn("API_KEY is not set; AI generation is disabled and the deterministic generators are used.");
    return null;
  }
  console.log(`AI generation enabled with model ${env.AI_MODEL}`);
  return createAiClientFromKey({ apiKey: env.API_KEY, model: env.AI_MODEL });
}

function startServer(): void {
  const env = loadEnv();
  const database = createDatabase(toPoolOptions(env.DATABASE_URL, env.DATABASE_CA_PATH));
  const app = createApp({
    database,
    jwtSecret: env.JWT_SECRET,
    today: createClock(env.APP_TIMEZONE),
    ai: createAiClient(env),
    trustProxy: env.TRUST_PROXY,
  });

  const server = app.listen(env.PORT, (error) => {
    if (error) throw error;
    console.log(`Server running on http://localhost:${env.PORT}`);
  });

  const shutdown = () => server.close(() => void database.close());
  SHUTDOWN_SIGNALS.forEach((signal) => process.once(signal, shutdown));
}

startServer();
