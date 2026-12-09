import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, it } from "node:test";
import { createApp } from "../../app.ts";
import { verifyAccessToken } from "../../shared/auth/accessToken.ts";
import { hashPassword } from "../../shared/auth/password.ts";
import type { Database, Queryable } from "../../shared/db/database.ts";
import { TERMS_VERSION } from "./types.ts";

const SECRET = "test-secret-with-at-least-32-characters";
const PASSWORD = "secreta#123";
const STORED_HASH = await hashPassword(PASSWORD);

interface UserRecord {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  terms_version: string;
  is_active: boolean;
}

let users: UserRecord[] = [];
let statements: string[] = [];

function duplicateEntry(): Error {
  return Object.assign(new Error("Duplicate entry"), { code: "ER_DUP_ENTRY" });
}

function insertUser([name, email, passwordHash, termsVersion]: unknown[]): number {
  if (users.some((user) => user.email === email)) throw duplicateEntry();
  const id = users.length + 1;
  users.push({ id, name: String(name), email: String(email), password_hash: String(passwordHash), terms_version: String(termsVersion), is_active: true });
  return id;
}

// Answers each statement of the auth feature by its text, like a users table kept in memory.
async function execute(sql: string, values: unknown[] = []): Promise<unknown> {
  statements.push(sql);
  const rows = (result: unknown) => [result, []];
  const byId = users.find((user) => user.id === values[0]);
  const active = byId?.is_active ? byId : undefined;
  if (sql.startsWith("select id from users where id = ? and is_active")) return rows(active ? [{ id: active.id }] : []);
  if (sql.startsWith("select id from users where id = ? for update")) return rows(byId ? [{ id: byId.id }] : []);
  if (sql.startsWith("insert into users")) return rows({ insertId: insertUser(values) });
  if (sql.includes("from users where email = ?")) return rows(users.filter((user) => user.email === values[0] && user.is_active));
  if (sql.startsWith("select id, name, email from users where id = ?")) return rows(active ? [active] : []);
  if (sql.startsWith("select password_hash from users")) return rows(byId ? [byId] : []);
  if (sql.startsWith("delete from users")) {
    users = users.filter((user) => user !== byId);
    return rows({ affectedRows: byId ? 1 : 0 });
  }
  throw new Error(`Unexpected statement: ${sql}`);
}

const connection = { execute } as unknown as Queryable;
const database: Database = { connection, transactionForUser: (_userId, work) => work(connection), close: async () => {} };

let server: Server;
let baseUrl: string;

// A fresh app per test so the in-memory attempt limits start empty every time.
beforeEach(async () => {
  const app = createApp({ database, jwtSecret: SECRET, today: () => "2026-12-08", ai: null });
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterEach(() => {
  server.closeAllConnections();
  server.close();
});

beforeEach(() => {
  users = [
    { id: 1, name: "Ana", email: "ana@correo.com", password_hash: STORED_HASH, terms_version: TERMS_VERSION, is_active: true },
    { id: 2, name: "Inactiva", email: "inactiva@correo.com", password_hash: STORED_HASH, terms_version: TERMS_VERSION, is_active: false },
  ];
  statements = [];
});

interface Reply<T> {
  status: number;
  body: T;
  headers: Headers;
}

interface ErrorBody {
  error: { code: string; message: string; details?: { field: string }[] };
}

interface SessionBody {
  token: string;
  user: { id: string; name: string; email: string };
}

async function send<T>(method: string, path: string, body?: unknown, token?: string): Promise<Reply<T>> {
  const response = await fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  return { status: response.status, body: (text ? JSON.parse(text) : null) as T, headers: response.headers };
}

async function login(email: string, password = PASSWORD) {
  return send<SessionBody & ErrorBody>("POST", "/api/auth/login", { email, password });
}

function registration(overrides: Record<string, unknown> = {}) {
  return { name: "Luis", email: "Luis@Correo.com", password: PASSWORD, acceptTerms: true, ...overrides };
}

describe("POST /api/auth/register", () => {
  it("creates the account with a hashed password and the accepted terms, and starts a session", async () => {
    const reply = await send<SessionBody>("POST", "/api/auth/register", registration());
    assert.equal(reply.status, 201);
    assert.deepEqual(reply.body.user, { id: "3", name: "Luis", email: "luis@correo.com" });
    assert.equal(await verifyAccessToken(reply.body.token, SECRET), 3);
    const stored = users.at(-1);
    assert.equal(stored?.terms_version, TERMS_VERSION);
    assert.match(stored?.password_hash ?? "", /^scrypt\$/);
    assert.ok(statements.some((sql) => sql.includes("terms_accepted_at") && sql.includes("current_timestamp")));
  });

  it("answers 409 EMAIL_TAKEN for a registered email in any letter case", async () => {
    const reply = await send<ErrorBody>("POST", "/api/auth/register", registration({ email: " ANA@correo.com" }));
    assert.deepEqual([reply.status, reply.body.error.code], [409, "EMAIL_TAKEN"]);
  });

  it("answers 400 VALIDATION_ERROR with the fields to fix", async () => {
    const reply = await send<ErrorBody>("POST", "/api/auth/register", registration({ password: "corta", acceptTerms: false }));
    assert.deepEqual([reply.status, reply.body.error.code], [400, "VALIDATION_ERROR"]);
    assert.deepEqual(reply.body.error.details?.map((detail) => detail.field), ["password", "acceptTerms"]);
    assert.equal(users.length, 2);
  });
});

describe("POST /api/auth/login", () => {
  it("starts a session for valid credentials", async () => {
    const reply = await login(" Ana@Correo.com ");
    assert.equal(reply.status, 200);
    assert.deepEqual(reply.body.user, { id: "1", name: "Ana", email: "ana@correo.com" });
    assert.equal(await verifyAccessToken(reply.body.token, SECRET), 1);
  });

  it("gives the same answer for a wrong password, an unknown email and an inactive account", async () => {
    const replies = [await login("ana@correo.com", "otra#1234"), await login("nadie@correo.com"), await login("inactiva@correo.com")];
    for (const reply of replies) {
      assert.deepEqual([reply.status, reply.body.error], [401, { code: "INVALID_CREDENTIALS", message: "Correo o contraseña incorrectos" }]);
    }
  });

  it("blocks the eleventh attempt for the same email with 429 and Retry-After", async () => {
    const email = "limite@correo.com";
    for (let attempt = 0; attempt < 10; attempt += 1) {
      assert.equal((await send("POST", "/api/auth/login", { email })).status, 400);
    }
    const blocked = await send<ErrorBody>("POST", "/api/auth/login", { email: " LIMITE@correo.com", password: PASSWORD });
    assert.deepEqual([blocked.status, blocked.body.error.code], [429, "TOO_MANY_REQUESTS"]);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
    assert.equal((await send("POST", "/api/auth/login", { email: "otra@correo.com" })).status, 400);
  });

  it("blocks an IP that rotates the email after 30 attempts, without affecting registration", async () => {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      assert.equal((await send("POST", "/api/auth/login", { email: `rota${attempt}@correo.com` })).status, 400);
    }
    const blocked = await send<ErrorBody>("POST", "/api/auth/login", { email: "nueva@correo.com" });
    assert.deepEqual([blocked.status, blocked.body.error.code], [429, "TOO_MANY_REQUESTS"]);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
    assert.equal((await send("POST", "/api/auth/register", registration())).status, 201);
  });

  it("clears the attempts of the account after a successful login", async () => {
    const email = "ana@correo.com";
    for (let attempt = 0; attempt < 9; attempt += 1) assert.equal((await send("POST", "/api/auth/login", { email })).status, 400);
    assert.equal((await login(email)).status, 200);
    for (let attempt = 0; attempt < 10; attempt += 1) assert.equal((await send("POST", "/api/auth/login", { email })).status, 400);
    assert.equal((await send("POST", "/api/auth/login", { email })).status, 429);
  });
});

describe("/api/auth/me", () => {
  it("returns the signed-in user", async () => {
    const { body } = await login("ana@correo.com");
    const reply = await send<{ user: unknown }>("GET", "/api/auth/me", undefined, body.token);
    assert.deepEqual([reply.status, reply.body], [200, { user: { id: "1", name: "Ana", email: "ana@correo.com" } }]);
  });

  it("requires a token", async () => {
    for (const [method, body] of [["GET", undefined], ["DELETE", { password: PASSWORD }]] as const) {
      const reply = await send<ErrorBody>(method, "/api/auth/me", body);
      assert.deepEqual([reply.status, reply.body.error.code], [401, "UNAUTHORIZED"]);
    }
  });

  it("keeps the account and answers INVALID_CREDENTIALS when the password is wrong", async () => {
    const { body } = await login("ana@correo.com");
    const reply = await send<ErrorBody>("DELETE", "/api/auth/me", { password: "otra#1234" }, body.token);
    assert.deepEqual([reply.status, reply.body.error.code], [401, "INVALID_CREDENTIALS"]);
    assert.equal(users.length, 2);
  });

  it("asks for the password before deleting", async () => {
    const { body } = await login("ana@correo.com");
    const reply = await send<ErrorBody>("DELETE", "/api/auth/me", undefined, body.token);
    assert.deepEqual([reply.status, reply.body.error.code], [400, "VALIDATION_ERROR"]);
  });

  it("deletes the account, after which its token no longer works", async () => {
    const { body } = await login("ana@correo.com");
    const reply = await send("DELETE", "/api/auth/me", { password: PASSWORD }, body.token);
    assert.deepEqual([reply.status, reply.body], [204, null]);
    assert.equal(users.some((user) => user.id === 1), false);
    assert.equal((await send("GET", "/api/auth/me", undefined, body.token)).status, 401);
  });

  it("blocks the sixth deletion attempt of the same user with 429 and keeps the account", async () => {
    const { body } = await login("ana@correo.com");
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal((await send("DELETE", "/api/auth/me", { password: "otra#1234" }, body.token)).status, 401);
    }
    const blocked = await send<ErrorBody>("DELETE", "/api/auth/me", { password: PASSWORD }, body.token);
    assert.deepEqual([blocked.status, blocked.body.error.code], [429, "TOO_MANY_REQUESTS"]);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
    assert.equal(users.some((user) => user.id === 1), true);
  });
});
