import { z } from "zod";
import { DEFAULT_AI_MODEL } from "../shared/ai/anthropicClient.ts";

const DEFAULT_PORT = 3000;
const DEFAULT_TIMEZONE = "America/Bogota";
const MIN_SECRET_LENGTH = 32;
const TRUST_PROXY_VALUE = /^(?:true|false|\d+)$/;

export const NODE_ENV = {
  DEVELOPMENT: "development",
  TEST: "test",
  PRODUCTION: "production",
} as const;

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

// Express reads a number as the count of trusted proxy hops and a boolean as trust all or none.
function toTrustProxy(value: string): boolean | number {
  if (value === "true" || value === "false") return value === "true";
  return Number(value);
}

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(DEFAULT_PORT),
  NODE_ENV: z.enum(NODE_ENV).default(NODE_ENV.DEVELOPMENT),
  DATABASE_URL: z.string({ error: "DATABASE_URL is required" }),
  DATABASE_CA_PATH: z.string().optional(),
  JWT_SECRET: z
    .string({ error: "JWT_SECRET is required" })
    .min(MIN_SECRET_LENGTH, { error: `JWT_SECRET must have at least ${MIN_SECRET_LENGTH} characters` }),
  APP_TIMEZONE: z.string().refine(isTimeZone, { error: "APP_TIMEZONE is not a valid time zone" }).default(DEFAULT_TIMEZONE),
  API_KEY: z.string().optional(),
  AI_MODEL: z.string().default(DEFAULT_AI_MODEL),
  TRUST_PROXY: z
    .string()
    .trim()
    .toLowerCase()
    .regex(TRUST_PROXY_VALUE, { error: "TRUST_PROXY must be true, false or a number of proxy hops" })
    .transform(toTrustProxy)
    .optional(),
});

export type Env = z.infer<typeof envSchema>;

// Blank entries such as `PORT=` count as missing so the defaults still apply.
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const present = Object.fromEntries(Object.entries(source).filter(([, value]) => value?.trim()));
  const result = envSchema.safeParse(present);
  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
