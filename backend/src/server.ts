import { createApp } from "./app.ts";
import { type Env, loadEnv, NODE_ENV, toSmtpConfig } from "./config/env.ts";
import type { AiClient } from "./shared/ai/aiClient.ts";
import { createAiClientFromKey } from "./shared/ai/anthropicClient.ts";
import { toPoolOptions } from "./shared/db/connectionOptions.ts";
import { createDatabase } from "./shared/db/database.ts";
import { createClock } from "./shared/lib/dates.ts";
import { createConsoleMailer } from "./shared/mail/consoleMailer.ts";
import type { Mailer } from "./shared/mail/mailer.ts";
import { createSmtpMailer } from "./shared/mail/smtpMailer.ts";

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

// Without SMTP, emails are printed to the console outside production so password recovery can still be tried locally.
function createMailer(env: Env): Mailer {
  const smtp = toSmtpConfig(env);
  if (smtp) return createSmtpMailer(smtp);
  console.warn("SMTP is not configured; emails such as password reset links will not be delivered.");
  return createConsoleMailer({ showContent: env.NODE_ENV !== NODE_ENV.PRODUCTION });
}

function startServer(): void {
  const env = loadEnv();
  const database = createDatabase(toPoolOptions(env.DATABASE_URL, env.DATABASE_CA_PATH));
  const app = createApp({
    database,
    jwtSecret: env.JWT_SECRET,
    today: createClock(env.APP_TIMEZONE),
    ai: createAiClient(env),
    mailer: createMailer(env),
    appUrl: env.APP_URL,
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
