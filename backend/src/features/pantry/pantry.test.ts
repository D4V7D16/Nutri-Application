import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { createApp } from "../../app.ts";
import { signAccessToken } from "../../shared/auth/accessToken.ts";
import type { Database, Queryable } from "../../shared/db/database.ts";
import { pantryItemPatchSchema, pantryItemSchema } from "./schemas.ts";

const SECRET = "test-secret-with-at-least-32-characters";
const USER_ID = 1;

describe("pantry item schema", () => {
  it("accepts a food and files it under 'other' when no category is chosen", () => {
    assert.deepEqual(pantryItemSchema.parse({ name: "  Arroz ", quantity: 1.25, unit: "kg" }), {
      name: "Arroz",
      quantity: 1.25,
      unit: "kg",
      category: "other",
    });
    assert.equal(pantryItemSchema.parse({ name: "Leche", quantity: 1, unit: "l", category: null }).category, "other");
    assert.equal(pantryItemSchema.parse({ name: "Manzanas", quantity: 4, unit: "unit", category: "fruits" }).category, "fruits");
  });

  it("rejects missing names, non-positive quantities, more than 2 decimals and unknown units or categories", () => {
    const valid = { name: "Arroz", quantity: 500, unit: "g" };
    const invalid = [
      { ...valid, name: "   " },
      { ...valid, name: "x".repeat(101) },
      { ...valid, quantity: 0 },
      { ...valid, quantity: -1 },
      { ...valid, quantity: 1.005 },
      { ...valid, quantity: "500" },
      { ...valid, quantity: 1_000_000 },
      { ...valid, unit: "lb" },
      { ...valid, category: "snacks" },
    ];
    for (const body of invalid) assert.equal(pantryItemSchema.safeParse(body).success, false, JSON.stringify(body));
  });

  it("accepts a partial update and rejects an empty one", () => {
    assert.deepEqual(pantryItemPatchSchema.parse({ quantity: 2.5 }), { quantity: 2.5 });
    assert.equal(pantryItemPatchSchema.safeParse({}).success, false);
    assert.equal(pantryItemPatchSchema.safeParse({ unknown: 1 }).success, false);
    assert.equal(pantryItemPatchSchema.safeParse({ quantity: 0 }).success, false);
  });
});

// Answers the account lookup only; any other statement fails, so these requests must stop before the database.
const connection = {
  async execute(sql: string, values: unknown[] = []) {
    if (!sql.startsWith("select id from users")) throw new Error("Database unavailable");
    return [values[0] === USER_ID ? [{ id: USER_ID }] : [], []];
  },
} as unknown as Queryable;

const database: Database = { connection, transactionForUser: (_userId, work) => work(connection), close: async () => {} };

let server: Server;
let baseUrl: string;
let token: string;

before(async () => {
  token = await signAccessToken(USER_ID, SECRET);
  const app = createApp({ database, jwtSecret: SECRET, today: () => "2026-12-08", ai: null, mailer: { send: async () => {} }, appUrl: "http://localhost:5173" });
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

async function send(method: string, path: string, body?: string, auth = true) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json", ...(auth && { authorization: `Bearer ${token}` }) },
    ...(body !== undefined && { body }),
  });
  const text = await response.text();
  return { status: response.status, code: text ? (JSON.parse(text) as { error?: { code: string } }).error?.code : undefined };
}

describe("pantry routes", () => {
  it("require authentication", async () => {
    for (const [method, path] of [["GET", "/api/pantry"], ["POST", "/api/pantry"], ["PUT", "/api/pantry/1"], ["DELETE", "/api/pantry/1"]] as const) {
      assert.deepEqual(await send(method, path, undefined, false), { status: 401, code: "UNAUTHORIZED" });
    }
  });

  it("validate the body and the id before reaching the database", async () => {
    assert.deepEqual(await send("POST", "/api/pantry", "{}"), { status: 400, code: "VALIDATION_ERROR" });
    assert.deepEqual(await send("PUT", "/api/pantry/1", "{}"), { status: 400, code: "VALIDATION_ERROR" });
    assert.deepEqual(await send("PUT", "/api/pantry/1"), { status: 400, code: "VALIDATION_ERROR" });
    assert.deepEqual(await send("PUT", "/api/pantry/abc", '{"quantity":1}'), { status: 404, code: "NOT_FOUND" });
    assert.deepEqual(await send("DELETE", "/api/pantry/0"), { status: 404, code: "NOT_FOUND" });
  });
});
