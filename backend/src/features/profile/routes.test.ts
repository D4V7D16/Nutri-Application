import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import { createApp } from "../../app.ts";
import { signAccessToken } from "../../shared/auth/accessToken.ts";
import type { Database, Queryable } from "../../shared/db/database.ts";
import { findProfile } from "./repository.ts";
import type { Profile } from "./types.ts";

const SECRET = "test-secret-with-at-least-32-characters";
const USER_ID = 1;
const TODAY = "2026-12-08";

let name = "Ana";
let stored: Profile | null = null;

// Answers each statement of the profile feature by its text, like one user whose profiles row may be missing.
async function execute(sql: string, values: unknown[] = []): Promise<unknown> {
  const rows = (result: unknown) => [result, []];
  if (sql.startsWith("select id from users")) return rows(values[0] === USER_ID ? [{ id: USER_ID }] : []);
  if (sql.startsWith("select u.name, u.email")) {
    return rows([{ name, email: "ana@correo.com", birth_date: stored?.birthDate ?? null, sex: stored?.sex ?? null }]);
  }
  if (sql.startsWith("select birth_date, sex from profiles")) return rows(stored ? [{ birth_date: stored.birthDate, sex: stored.sex }] : []);
  if (sql.startsWith("update users set name")) {
    name = String(values[0]);
    return rows({ affectedRows: 1 });
  }
  if (sql.startsWith("insert into profiles")) {
    stored = { birthDate: String(values[1]), sex: values[2] as Profile["sex"] };
    return rows({ affectedRows: 1 });
  }
  throw new Error(`Unexpected statement: ${sql}`);
}

const connection = { execute } as unknown as Queryable;
const database: Database = { connection, transactionForUser: (_userId, work) => work(connection), close: async () => {} };

let server: Server;
let baseUrl: string;
let token: string;

before(async () => {
  token = await signAccessToken(USER_ID, SECRET);
  const app = createApp({ database, jwtSecret: SECRET, today: () => TODAY, ai: null, mailer: { send: async () => {} }, appUrl: "http://localhost:5173" });
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

beforeEach(() => {
  name = "Ana";
  stored = null;
});

async function send<T>(method: string, body?: unknown, auth = true): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}/api/profile`, {
    method,
    headers: { "content-type": "application/json", ...(auth && { authorization: `Bearer ${token}` }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  return { status: response.status, body: (await response.json()) as T };
}

interface ErrorBody {
  error: { code: string; details?: { field: string }[] };
}

describe("profile routes", () => {
  it("require authentication", async () => {
    for (const method of ["GET", "PUT"]) {
      assert.equal((await send<ErrorBody>(method, undefined, false)).body.error.code, "UNAUTHORIZED");
    }
  });

  it("return null personal data while the profile is missing", async () => {
    const reply = await send("GET");
    assert.deepEqual(reply, { status: 200, body: { profile: { name: "Ana", email: "ana@correo.com", birthDate: null, sex: null } } });
  });

  it("save the name, birth date and sex", async () => {
    const reply = await send("PUT", { name: " Ana María ", birthDate: "1995-04-30", sex: "female" });
    const profile = { name: "Ana María", email: "ana@correo.com", birthDate: "1995-04-30", sex: "female" };
    assert.deepEqual(reply, { status: 200, body: { profile } });
    assert.deepEqual(await findProfile(connection, USER_ID), { birthDate: "1995-04-30", sex: "female" });
  });

  it("reject a birth date outside the allowed ages without saving", async () => {
    const reply = await send<ErrorBody>("PUT", { name: "Ana", birthDate: "2020-01-01", sex: "female" });
    assert.deepEqual([reply.status, reply.body.error.code, reply.body.error.details?.[0]?.field], [400, "VALIDATION_ERROR", "birthDate"]);
    assert.equal(stored, null);
  });

  it("report every missing field", async () => {
    const reply = await send<ErrorBody>("PUT", {});
    assert.deepEqual(reply.body.error.details?.map((detail) => detail.field), ["name", "birthDate", "sex"]);
  });
});
