import { z } from "zod";
import { DEFAULT_AI_MODEL } from "../shared/ai/anthropicClient.ts";
import type { SmtpConfig } from "../shared/mail/smtpMailer.ts";

const DEFAULT_PORT = 3000;
const DEFAULT_TIMEZONE = "America/Bogota";
const DEFAULT_APP_URL = "http://localhost:5173";
const DEFAULT_SMTP_PORT = 587;
const MIN_SECRET_LENGTH = 32;
const TRUST_PROXY_VALUE = /^(?:true|false|\d+)$/;
const TRAILING_SLASHES = /\/+$/;
const SMTP_REQUIRED_KEYS = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "MAIL_FROM"] as const;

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

function hasCompleteOrNoSmtp(env: Partial<Record<(typeof SMTP_REQUIRED_KEYS)[number], string>>): boolean {
  const present = SMTP_REQUIRED_KEYS.filter((key) => env[key] !== undefined).length;
  return present === 0 || present === SMTP_REQUIRED_KEYS.length;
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
  APP_URL: z
    .url({ protocol: /^https?$/, error: "APP_URL must be an http or https URL" })
    .transform((url) => url.replace(TRAILING_SLASHES, ""))
    .optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(DEFAULT_SMTP_PORT),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: z.stringbool({ error: "SMTP_SECURE must be true or false" }).default(false),
  MAIL_FROM: z.string().optional(),
})
  .refine((env) => env.NODE_ENV !== NODE_ENV.PRODUCTION || env.APP_URL !== undefined, {
    error: "APP_URL is required in production",
    path: ["APP_URL"],
  })
  .refine(hasCompleteOrNoSmtp, { error: `SMTP is partially configured: set ${SMTP_REQUIRED_KEYS.join(", ")} together, or none of them` })
  .transform(({ APP_URL, ...env }) => ({ ...env, APP_URL: APP_URL ?? DEFAULT_APP_URL }));

export type Env = z.infer<typeof envSchema>;

// Null means mail is not configured; hasCompleteOrNoSmtp already rejected a partial setup.
export function toSmtpConfig(env: Env): SmtpConfig | null {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass, MAIL_FROM: from } = env;
  return host && user && pass && from ? { host, port: env.SMTP_PORT, secure: env.SMTP_SECURE, user, pass, from } : null;
}

// Blank entries such as `PORT=` count as missing so the defaults still apply.
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const present = Object.fromEntries(Object.entries(source).filter(([, value]) => value?.trim()));
  const result = envSchema.safeParse(present);
  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
