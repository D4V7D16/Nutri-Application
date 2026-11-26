import { createApp } from "./app.ts";
import { loadEnv } from "./config/env.ts";
import { toPoolOptions } from "./shared/db/connectionOptions.ts";
import { createDatabase } from "./shared/db/database.ts";
import { createClock } from "./shared/lib/dates.ts";

const SHUTDOWN_SIGNALS = ["SIGINT", "SIGTERM"] as const;

function startServer(): void {
  const env = loadEnv();
  const database = createDatabase(toPoolOptions(env.DATABASE_URL, env.DATABASE_CA_PATH));
  const app = createApp({ database, jwtSecret: env.JWT_SECRET, today: createClock(env.APP_TIMEZONE) });

  const server = app.listen(env.PORT, (error) => {
    if (error) throw error;
    console.log(`Server running on http://localhost:${env.PORT}`);
  });

  const shutdown = () => server.close(() => void database.close());
  SHUTDOWN_SIGNALS.forEach((signal) => process.once(signal, shutdown));
}

startServer();
