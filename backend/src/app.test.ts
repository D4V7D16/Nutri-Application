import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it, mock } from "node:test";
import { SignJWT, UnsecuredJWT } from "jose";
import { type AppDependencies, createApp } from "./app.ts";
import { AUTH_IP_LIMIT } from "./features/auth/attemptLimit.ts";
import { signAccessToken } from "./shared/auth/accessToken.ts";
import type { Database, Queryable } from "./shared/db/database.ts";

const SECRET = "test-secret-with-at-least-32-characters";
const ACTIVE_USER_ID = 1;
const INACTIVE_USER_ID = 2;
const APP_ORIGIN = "http://localhost:5173";

// Answers the account lookup only; any other statement fails like a broken database.
async function executeStub(sql: string, values: unknown[] = []): Promise<unknown> {
  if (!sql.startsWith("select id from users")) throw new Error("Database unavailable");
  return [values[0] === ACTIVE_USER_ID ? [{ id: ACTIVE_USER_ID }] : [], []];
}

const connection = { execute: executeStub } as unknown as Queryable;

const database: Database = {
  connection,
  transactionForUser: (_userId, work) => work(connection),
  close: async () => {},
};

let server: Server;
let baseUrl: string;
let activeToken: string;

async function listen(trustProxy?: AppDependencies["trustProxy"]): Promise<{ server: Server; baseUrl: string }> {
  const app = createApp({
    database,
    jwtSecret: SECRET,
    today: () => "2026-11-25",
    ai: null,
    mailer: { send: async () => {} },
    appUrl: APP_ORIGIN,
    trustProxy,
  });
  const started = await new Promise<Server>((resolve) => {
    const listening: Server = app.listen(0, "127.0.0.1", () => resolve(listening));
  });
  return { server: started, baseUrl: `http://127.0.0.1:${(started.address() as AddressInfo).port}` };
}

before(async () => {
  activeToken = await signAccessToken(ACTIVE_USER_ID, SECRET);
  ({ server, baseUrl } = await listen());
});

after(() => {
  server.close();
});

interface ErrorBody {
  error: { code: string; message: string; details?: unknown[] };
}

async function send(method: string, path: string, body?: string, token: string | null = activeToken) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json", ...(token !== null && { authorization: `Bearer ${token}` }) },
    ...(body !== undefined && { body }),
  });
  return { status: response.status, text: await response.text() };
}

async function assertError(result: Awaited<ReturnType<typeof send>>, status: number, code: string): Promise<ErrorBody> {
  const body = JSON.parse(result.text) as ErrorBody;
  assert.deepEqual({ status: result.status, code: body.error.code }, { status, code });
  return body;
}

function hs256(secret: string) {
  return new SignJWT().setProtectedHeader({ alg: "HS256" }).setSubject("1").setIssuedAt().sign(new TextEncoder().encode(secret));
}

describe("public routes", () => {
  it("answers the health check without a token", async () => {
    assert.deepEqual(await send("GET", "/api/health", undefined, null), { status: 200, text: '{"status":"ok"}' });
  });

  it("answers 404 for unknown routes", async () => {
    await assertError(await send("GET", "/api/unknown"), 404, "NOT_FOUND");
  });
});

describe("authentication", () => {
  it("protects every private route", async () => {
    const routes = [
      ["GET", "/api/auth/me"],
      ["DELETE", "/api/auth/me"],
      ["GET", "/api/profile"],
      ["PUT", "/api/profile"],
      ["GET", "/api/health-conditions"],
      ["POST", "/api/health-conditions"],
      ["PUT", "/api/health-conditions/declaration"],
      ["PUT", "/api/health-conditions/1"],
      ["DELETE", "/api/health-conditions/1"],
      ["GET", "/api/measurements"],
      ["POST", "/api/measurements"],
      ["GET", "/api/goals"],
      ["PUT", "/api/goals/active"],
      ["GET", "/api/setup-status"],
      ["GET", "/api/warnings"],
      ["PATCH", "/api/warnings/read"],
      ["PATCH", "/api/warnings/1/read"],
    ] as const;
    for (const [method, path] of routes) {
      await assertError(await send(method, path, undefined, null), 401, "UNAUTHORIZED");
    }
  });

  it("rejects invalid, expired, unsigned and non-expiring tokens", async () => {
    const tokens = [
      "garbage",
      await signAccessToken(ACTIVE_USER_ID, "another-secret-with-at-least-32-chars"),
      await signAccessToken(ACTIVE_USER_ID, SECRET, "-1s"),
      new UnsecuredJWT().setSubject("1").setExpirationTime("1h").encode(),
      await hs256(SECRET),
    ];
    for (const token of tokens) {
      await assertError(await send("GET", "/api/goals", undefined, token), 401, "UNAUTHORIZED");
    }
  });

  it("rejects a valid token of an inactive or deleted account", async () => {
    const token = await signAccessToken(INACTIVE_USER_ID, SECRET);
    await assertError(await send("GET", "/api/goals", undefined, token), 401, "UNAUTHORIZED");
  });
});

describe("request errors", () => {
  it("reports malformed JSON", async () => {
    await assertError(await send("POST", "/api/measurements", "{oops"), 400, "MALFORMED_JSON");
  });

  it("reports validation errors by field, also for a missing body", async () => {
    const body = await assertError(await send("POST", "/api/measurements", "{}"), 400, "VALIDATION_ERROR");
    assert.equal(body.error.details?.length, 3);
    await assertError(await send("PUT", "/api/goals/active"), 400, "VALIDATION_ERROR");
    await assertError(await send("POST", "/api/health-conditions", "[]"), 400, "VALIDATION_ERROR");
    await assertError(await send("PUT", "/api/health-conditions/declaration", "{}"), 400, "VALIDATION_ERROR");
  });

  it("rejects future measurements before reaching the database", async () => {
    const body = JSON.stringify({ weightKg: 60, heightCm: 165, activityLevel: "light", measuredAt: "2026-11-26" });
    await assertError(await send("POST", "/api/measurements", body), 400, "DATE_IN_FUTURE");
  });

  it("answers 404 for ids that cannot exist", async () => {
    for (const id of ["abc", "0", "-1", "1.5", "99999999999", "1%20or%201=1"]) {
      await assertError(await send("DELETE", `/api/health-conditions/${id}`), 404, "NOT_FOUND");
      await assertError(await send("PATCH", `/api/warnings/${id}/read`), 404, "NOT_FOUND");
    }
  });

  it("hides internal failures behind a generic message", async () => {
    const log = mock.method(console, "error", () => {});
    const result = await send("GET", "/api/goals");
    log.mock.restore();
    await assertError(result, 500, "INTERNAL_ERROR");
    assert.doesNotMatch(result.text, /Database unavailable/);
  });
});

function fromOrigin(method: string, origin: string, headers: Record<string, string> = {}) {
  return fetch(`${baseUrl}/api/health`, { method, headers: { origin, ...headers } });
}

describe("cors", () => {
  it("allows the frontend origin and exposes Retry-After", async () => {
    const response = await fromOrigin("GET", APP_ORIGIN);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("access-control-allow-origin"), APP_ORIGIN);
    assert.equal(response.headers.get("access-control-expose-headers"), "Retry-After");
    assert.equal(response.headers.get("access-control-allow-credentials"), null);
    assert.match(response.headers.get("vary") ?? "", /Origin/);
  });

  it("sends no CORS headers to other origins", async () => {
    for (const origin of ["https://evil.example", "http://localhost:5173.evil.example", "http://localhost:5174"]) {
      const response = await fromOrigin("GET", origin);
      assert.equal(response.headers.get("access-control-allow-origin"), null);
      assert.match(response.headers.get("vary") ?? "", /Origin/);
    }
  });

  it("answers the frontend preflight with 204 and the allowed methods and headers", async () => {
    const response = await fromOrigin("OPTIONS", APP_ORIGIN, {
      "access-control-request-method": "DELETE",
      "access-control-request-headers": "authorization, content-type",
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), APP_ORIGIN);
    assert.equal(response.headers.get("access-control-allow-methods"), "GET, POST, PUT, PATCH, DELETE");
    assert.equal(response.headers.get("access-control-allow-headers"), "Authorization, Content-Type");
    assert.equal(response.headers.get("access-control-max-age"), "600");
  });

  it("answers a foreign preflight with 204 but without allow headers", async () => {
    const response = await fromOrigin("OPTIONS", "https://evil.example", { "access-control-request-method": "POST" });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), null);
    assert.equal(response.headers.get("access-control-allow-methods"), null);
  });
});

// Fills the per-IP login bucket of one forwarded client, then reports the status a second forwarded client gets.
async function secondClientStatusAfterFirstIsThrottled(trustProxy?: AppDependencies["trustProxy"]): Promise<number> {
  const proxied = await listen(trustProxy);
  const login = (client: string, attempt: number) =>
    fetch(`${proxied.baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": client },
      body: JSON.stringify({ email: `user${attempt}@example.com` }),
    });
  try {
    for (let attempt = 0; attempt < AUTH_IP_LIMIT.limit; attempt++) await login("203.0.113.1", attempt);
    return (await login("203.0.113.2", AUTH_IP_LIMIT.limit)).status;
  } finally {
    proxied.server.close();
  }
}

describe("trust proxy", () => {
  it("keys the per-IP limit by the forwarded client only when proxies are trusted", async () => {
    assert.equal(await secondClientStatusAfterFirstIsThrottled(), 429);
    assert.equal(await secondClientStatusAfterFirstIsThrottled(1), 400);
  });
});
