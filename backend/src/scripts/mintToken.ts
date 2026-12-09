import { loadEnv, NODE_ENV } from "../config/env.ts";
import { signAccessToken } from "../shared/auth/accessToken.ts";
import { parseId } from "../shared/lib/ids.ts";

// Development helper to call the API as an existing user without going through POST /api/auth/login.
async function main(): Promise<void> {
  const env = loadEnv();
  if (env.NODE_ENV === NODE_ENV.PRODUCTION) throw new Error("Tokens cannot be minted in production");
  const userId = parseId(process.argv[2]);
  if (userId === null) throw new Error("Usage: npm run token -- <users.id>");
  console.log(await signAccessToken(userId, env.JWT_SECRET));
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
