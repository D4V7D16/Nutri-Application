import { readFileSync } from "node:fs";
import type { PoolOptions, SslOptions } from "mysql2/promise";

const DEFAULT_MYSQL_PORT = 3306;
const CONNECTION_LIMIT = 10;

const SSL_MODE = {
  DISABLED: "DISABLED",
  REQUIRED: "REQUIRED",
  VERIFY_CA: "VERIFY_CA",
  VERIFY_IDENTITY: "VERIFY_IDENTITY",
} as const;

// Follows the MySQL ssl-mode semantics: REQUIRED encrypts without verifying unless a CA is provided.
function toSslOptions(sslMode: string, caPath: string | undefined): SslOptions | undefined {
  const ca = caPath ? readFileSync(caPath, "utf8") : undefined;
  switch (sslMode) {
    case SSL_MODE.DISABLED:
      return undefined;
    case SSL_MODE.REQUIRED:
      return { ca, rejectUnauthorized: ca !== undefined };
    case SSL_MODE.VERIFY_CA:
      return { ca, rejectUnauthorized: true };
    case SSL_MODE.VERIFY_IDENTITY:
      return { ca, rejectUnauthorized: true, verifyIdentity: true };
    default:
      throw new Error(`Unsupported ssl-mode in DATABASE_URL: ${sslMode}`);
  }
}

function parseMysqlUrl(databaseUrl: string): URL {
  const url = URL.canParse(databaseUrl) ? new URL(databaseUrl) : null;
  if (url?.protocol !== "mysql:" || url.pathname.length <= 1) {
    throw new Error("DATABASE_URL must look like mysql://user:password@host:port/database");
  }
  return url;
}

export function toPoolOptions(databaseUrl: string, caPath?: string): PoolOptions {
  const url = parseMysqlUrl(databaseUrl);
  const sslMode = (url.searchParams.get("ssl-mode") ?? SSL_MODE.DISABLED).toUpperCase();
  const ssl = toSslOptions(sslMode, caPath);
  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : DEFAULT_MYSQL_PORT,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    connectionLimit: CONNECTION_LIMIT,
    charset: "utf8mb4",
    timezone: "Z",
    decimalNumbers: true,
    dateStrings: ["DATE"],
    ...(ssl && { ssl }),
  };
}
