import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { decodeJwt, SignJWT } from "jose";
import { createApp } from "../../app.ts";
import { verifyAccessToken } from "../../shared/auth/accessToken.ts";
import { hashPassword } from "../../shared/auth/password.ts";
import type { Database, Queryable } from "../../shared/db/database.ts";
import type { Mailer, MailMessage } from "../../shared/mail/mailer.ts";
import { TERMS_VERSION } from "./types.ts";

const SECRET = "test-secret-with-at-least-32-characters";
const PASSWORD = "secreta#123";
const NEW_PASSWORD = "nueva#clave9";
const STORED_HASH = await hashPassword(PASSWORD);
const APP_URL = "http://localhost:5173";
const RESET_LINK = /^http:\/\/localhost:5173\/restablecer-contrasena\?token=([\w-]+)$/m;
const SECONDS_PER_HOUR = 3600;
const MS_PER_MINUTE = 60_000;

interface UserRecord {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  terms_version: string;
  is_active: boolean;
  password_changed_at: number | null;
}

interface ResetTokenRecord {
  user_id: number;
  token_hash: string;
  expires_at: number;
  used_at: number | null;
}

let users: UserRecord[] = [];
let resetTokens: ResetTokenRecord[] = [];
let statements: string[] = [];
let sentMails: MailMessage[] = [];
let sendMail: (message: MailMessage) => Promise<void>;

function duplicateEntry(): Error {
  return Object.assign(new Error("Duplicate entry"), { code: "ER_DUP_ENTRY" });
}

function insertUser([name, email, passwordHash, termsVersion]: unknown[]): number {
  if (users.some((user) => user.email === email)) throw duplicateEntry();
  const id = users.length + 1;
  users.push({
    id,
    name: String(name),
    email: String(email),
    password_hash: String(passwordHash),
    terms_version: String(termsVersion),
    is_active: true,
    password_changed_at: null,
  });
  return id;
}

// Mirrors the SQL of the auth middleware: sessions issued before the password change, in whole seconds, are revoked.
function hasValidSession(user: UserRecord | undefined, issuedAtSeconds: unknown): boolean {
  return user !== undefined && (user.password_changed_at === null || user.password_changed_at <= Number(issuedAtSeconds));
}

function consumeToken([tokenHash, userId]: unknown[]): number {
  const token = resetTokens.find((row) => row.token_hash === tokenHash && row.user_id === userId && row.used_at === null);
  if (!token || token.expires_at <= Date.now()) return 0;
  token.used_at = Date.now();
  return 1;
}

// Answers each statement of the auth feature by its text, like users and password_reset_tokens tables kept in memory.
async function execute(sql: string, values: unknown[] = []): Promise<unknown> {
  statements.push(sql);
  const rows = (result: unknown) => [result, []];
  const byId = users.find((user) => user.id === values[0]);
  const active = byId?.is_active ? byId : undefined;
  if (sql.startsWith("select id from users where id = ? and is_active")) return rows(hasValidSession(active, values[1]) ? [{ id: values[0] }] : []);
  if (sql.startsWith("select id from users where id = ? for update")) return rows(byId ? [{ id: byId.id }] : []);
  if (sql.startsWith("insert into users")) return rows({ insertId: insertUser(values) });
  if (sql.includes("from users where email = ?")) return rows(users.filter((user) => user.email === values[0] && user.is_active));
  if (sql.startsWith("select id, name, email from users where id = ?")) return rows(active ? [active] : []);
  if (sql.startsWith("select password_hash from users")) return rows(byId ? [byId] : []);
  if (sql.startsWith("update users set password_hash")) {
    const user = users.find((candidate) => candidate.id === values[2]);
    Object.assign(user ?? {}, { password_hash: values[0], password_changed_at: values[1] });
    return rows({ affectedRows: user ? 1 : 0 });
  }
  if (sql.startsWith("delete from users")) {
    users = users.filter((user) => user !== byId);
    return rows({ affectedRows: byId ? 1 : 0 });
  }
  if (sql.startsWith("delete from password_reset_tokens")) {
    const onlyUnused = sql.includes("used_at is null");
    resetTokens = resetTokens.filter((row) => row.user_id !== values[0] || (onlyUnused && row.used_at !== null));
    return rows({ affectedRows: 0 });
  }
  if (sql.startsWith("insert into password_reset_tokens")) {
    const [userId, tokenHash, ttlMinutes] = values as [number, string, number];
    resetTokens.push({ user_id: userId, token_hash: tokenHash, expires_at: Date.now() + ttlMinutes * MS_PER_MINUTE, used_at: null });
    return rows({ affectedRows: 1 });
  }
  if (sql.startsWith("select user_id from password_reset_tokens")) return rows(resetTokens.filter((row) => row.token_hash === values[0]));
  if (sql.startsWith("update password_reset_tokens set used_at")) return rows({ affectedRows: consumeToken(values) });
  throw new Error(`Unexpected statement: ${sql}`);
}

const connection = { execute } as unknown as Queryable;
const database: Database = { connection, transactionForUser: (_userId, work) => work(connection), close: async () => {} };
const mailer: Mailer = { send: (message) => sendMail(message) };

let server: Server;
let baseUrl: string;

// A fresh app per test so the in-memory attempt limits start empty every time.
beforeEach(async () => {
  const app = createApp({ database, jwtSecret: SECRET, today: () => "2026-12-08", ai: null, mailer, appUrl: APP_URL, trustProxy: 1 });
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
  const user = { terms_version: TERMS_VERSION, password_hash: STORED_HASH, password_changed_at: null };
  users = [
    { ...user, id: 1, name: "Ana", email: "ana@correo.com", is_active: true },
    { ...user, id: 2, name: "Inactiva", email: "inactiva@correo.com", is_active: false },
  ];
  resetTokens = [];
  statements = [];
  sentMails = [];
  sendMail = async (message) => {
    sentMails.push(message);
  };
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

async function request<T>(method: string, path: string, body: unknown, headers: Record<string, string>): Promise<Reply<T>> {
  const response = await fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json", ...headers },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  return { status: response.status, body: (text ? JSON.parse(text) : null) as T, headers: response.headers };
}

function send<T>(method: string, path: string, body?: unknown, token?: string): Promise<Reply<T>> {
  return request<T>(method, path, body, token ? { authorization: `Bearer ${token}` } : {});
}

async function login(email: string, password = PASSWORD, remember?: boolean) {
  return send<SessionBody & ErrorBody>("POST", "/api/auth/login", { email, password, remember });
}

// The app trusts one proxy hop, so X-Forwarded-For sets the client IP Express sees.
function loginFrom(client: string, email: string, password = PASSWORD) {
  return request<ErrorBody>("POST", "/api/auth/login", { email, password }, { "x-forwarded-for": client });
}

function registration(overrides: Record<string, unknown> = {}) {
  return { name: "Luis", email: "Luis@Correo.com", password: PASSWORD, acceptTerms: true, ...overrides };
}

function forgot(email: unknown) {
  return send<ErrorBody>("POST", "/api/auth/password/forgot", { email });
}

function reset(token: string, password = NEW_PASSWORD) {
  return send<ErrorBody>("POST", "/api/auth/password/reset", { token, password });
}

function lifetimeSeconds(token: string): number {
  const { exp = 0, iat = 0 } = decodeJwt(token);
  return exp - iat;
}

function linkToken(message: MailMessage | undefined): string {
  const token = RESET_LINK.exec(message?.text ?? "")?.[1];
  assert.ok(token, "the email carries a reset link");
  return token;
}

async function requestResetToken(email = "ana@correo.com"): Promise<string> {
  assert.equal((await forgot(email)).status, 202);
  return linkToken(sentMails.at(-1));
}

function tokenIssuedAt(userId: number, issuedAtSeconds: number): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt(issuedAtSeconds)
    .setExpirationTime(issuedAtSeconds + SECONDS_PER_HOUR)
    .sign(new TextEncoder().encode(SECRET));
}

describe("POST /api/auth/register", () => {
  it("creates the account with a hashed password and the accepted terms, and starts a session", async () => {
    const reply = await send<SessionBody>("POST", "/api/auth/register", registration());
    assert.equal(reply.status, 201);
    assert.deepEqual(reply.body.user, { id: "3", name: "Luis", email: "luis@correo.com" });
    assert.equal((await verifyAccessToken(reply.body.token, SECRET))?.userId, 3);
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
    assert.equal((await verifyAccessToken(reply.body.token, SECRET))?.userId, 1);
  });

  it("issues an 8-hour token by default and a 7-day token when asked to remember the session", async () => {
    assert.equal(lifetimeSeconds((await login("ana@correo.com")).body.token), 8 * SECONDS_PER_HOUR);
    assert.equal(lifetimeSeconds((await login("ana@correo.com", PASSWORD, false)).body.token), 8 * SECONDS_PER_HOUR);
    assert.equal(lifetimeSeconds((await login("ana@correo.com", PASSWORD, true)).body.token), 7 * 24 * SECONDS_PER_HOUR);
  });

  it("rejects a remember flag that is not a boolean", async () => {
    const reply = await send<ErrorBody>("POST", "/api/auth/login", { email: "ana@correo.com", password: PASSWORD, remember: "yes" });
    assert.deepEqual([reply.status, reply.body.error.code], [400, "VALIDATION_ERROR"]);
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

  it("blocks the eleventh attempt for the same email even when each attempt comes from a different IP", async () => {
    const email = "nadie@correo.com";
    for (let attempt = 0; attempt < 10; attempt += 1) assert.equal((await loginFrom(`203.0.113.${attempt}`, email)).status, 401);
    const blocked = await loginFrom("198.51.100.7", " NADIE@correo.com");
    assert.deepEqual([blocked.status, blocked.body.error.code], [429, "TOO_MANY_REQUESTS"]);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
    assert.equal((await loginFrom("198.51.100.7", "ana@correo.com", "otra#1234")).status, 401);
  });

  it("clears the attempts of the account after a successful login from any IP", async () => {
    const email = "ana@correo.com";
    const wrong = (attempt: number) => loginFrom(`203.0.113.${attempt}`, email, "otra#1234");
    for (let attempt = 0; attempt < 9; attempt += 1) assert.equal((await wrong(attempt)).status, 401);
    assert.equal((await loginFrom("198.51.100.7", email)).status, 200);
    for (let attempt = 0; attempt < 10; attempt += 1) assert.equal((await wrong(attempt)).status, 401);
    assert.equal((await wrong(10)).status, 429);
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

  it("rejects a signed token without an issue time, since it could never be revoked", async () => {
    const token = await new SignJWT()
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("1")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(SECRET));
    assert.equal((await send("GET", "/api/auth/me", undefined, token)).status, 401);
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

describe("POST /api/auth/password/forgot", () => {
  it("answers 202 and emails a 30-minute link to an active account, storing only the token hash", async () => {
    const reply = await forgot(" Ana@Correo.com ");
    assert.deepEqual([reply.status, reply.body], [202, {}]);
    assert.equal(sentMails.length, 1);
    const [mail] = sentMails;
    assert.equal(mail?.to, "ana@correo.com");
    assert.match(mail?.text ?? "", /30 minutos/);
    const token = linkToken(mail);
    assert.ok(mail?.html.includes(`${APP_URL}/restablecer-contrasena?token=${token}`));
    assert.equal(resetTokens.length, 1);
    assert.equal(resetTokens[0]?.token_hash, createHash("sha256").update(token).digest("hex"));
    assert.ok(!JSON.stringify(resetTokens).includes(token));
  });

  it("answers the same 202 for unknown and inactive emails without sending anything", async () => {
    for (const email of ["nadie@correo.com", "inactiva@correo.com"]) {
      const reply = await forgot(email);
      assert.deepEqual([reply.status, reply.body], [202, {}]);
    }
    assert.deepEqual([sentMails.length, resetTokens.length], [0, 0]);
  });

  it("answers 400 VALIDATION_ERROR for a malformed email", async () => {
    for (const email of ["ana@", "", 42]) {
      const reply = await forgot(email);
      assert.deepEqual([reply.status, reply.body.error.code], [400, "VALIDATION_ERROR"]);
    }
  });

  it("still answers 202 when the email cannot be delivered", async () => {
    sendMail = async () => {
      throw new Error("SMTP down");
    };
    const log = mock.method(console, "error", () => {});
    const reply = await forgot("ana@correo.com");
    await new Promise((resolve) => setImmediate(resolve));
    log.mock.restore();
    assert.equal(reply.status, 202);
    assert.equal(log.mock.callCount(), 1);
  });

  it("replaces the previous link with each new request", async () => {
    const first = await requestResetToken();
    const second = await requestResetToken();
    assert.equal(resetTokens.length, 1);
    assert.equal((await reset(first)).body.error.code, "INVALID_RESET_TOKEN");
    assert.equal((await reset(second)).status, 204);
  });

  it("blocks the fourth request for the same email with 429", async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) assert.equal((await forgot("ana@correo.com")).status, 202);
    const blocked = await forgot(" ANA@correo.com");
    assert.deepEqual([blocked.status, blocked.body.error.code], [429, "TOO_MANY_REQUESTS"]);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
    assert.equal(sentMails.length, 3);
    assert.equal((await forgot("otra@correo.com")).status, 202);
  });

  it("blocks an IP that rotates the email after 10 requests", async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) assert.equal((await forgot(`rota${attempt}@correo.com`)).status, 202);
    const blocked = await forgot("nueva@correo.com");
    assert.deepEqual([blocked.status, blocked.body.error.code], [429, "TOO_MANY_REQUESTS"]);
  });
});

describe("POST /api/auth/password/reset", () => {
  it("changes the password with a valid link, only once", async () => {
    const token = await requestResetToken();
    const reply = await reset(token);
    assert.deepEqual([reply.status, reply.body], [204, null]);
    assert.equal((await login("ana@correo.com")).status, 401);
    assert.equal((await login("ana@correo.com", NEW_PASSWORD)).status, 200);
    const reused = await reset(token, "otra#clave99");
    assert.deepEqual([reused.status, reused.body.error], [
      400,
      { code: "INVALID_RESET_TOKEN", message: "El enlace para restablecer la contraseña no es válido o ya venció." },
    ]);
    assert.equal((await login("ana@correo.com", NEW_PASSWORD)).status, 200);
  });

  it("rejects an expired or unknown link with 400 INVALID_RESET_TOKEN and keeps the password", async () => {
    const token = await requestResetToken();
    Object.assign(resetTokens[0] ?? {}, { expires_at: Date.now() - 1 });
    for (const candidate of [token, "desconocido"]) {
      const reply = await reset(candidate);
      assert.deepEqual([reply.status, reply.body.error.code], [400, "INVALID_RESET_TOKEN"]);
    }
    assert.equal((await login("ana@correo.com")).status, 200);
  });

  it("applies the registration password rules and keeps the link usable after a rejected password", async () => {
    const token = await requestResetToken();
    const weak = await reset(token, "corta");
    assert.deepEqual([weak.status, weak.body.error.code, weak.body.error.details?.[0]?.field], [400, "VALIDATION_ERROR", "password"]);
    const missing = await send<ErrorBody>("POST", "/api/auth/password/reset", { password: NEW_PASSWORD });
    assert.deepEqual([missing.status, missing.body.error.code], [400, "VALIDATION_ERROR"]);
    assert.equal((await reset(token)).status, 204);
  });

  it("revokes the sessions issued before the reset and accepts those issued in the same second or later", async () => {
    const token = await requestResetToken();
    assert.equal((await reset(token)).status, 204);
    const changedAt = users[0]?.password_changed_at ?? 0;
    assert.ok(Math.abs(changedAt - Date.now() / 1000) < 5);
    const status = async (issuedAt: number) => (await send("GET", "/api/auth/me", undefined, await tokenIssuedAt(1, issuedAt))).status;
    assert.equal(await status(changedAt - SECONDS_PER_HOUR), 401);
    assert.equal(await status(changedAt - 1), 401);
    assert.equal(await status(changedAt), 200);
    assert.equal(await status(changedAt + 1), 200);
    const { body } = await login("ana@correo.com", NEW_PASSWORD);
    assert.equal((await send("GET", "/api/auth/me", undefined, body.token)).status, 200);
  });

  it("blocks the eleventh attempt from the same IP with 429", async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) assert.equal((await reset(`falso${attempt}`)).status, 400);
    const blocked = await reset("falso");
    assert.deepEqual([blocked.status, blocked.body.error.code], [429, "TOO_MANY_REQUESTS"]);
  });
});
