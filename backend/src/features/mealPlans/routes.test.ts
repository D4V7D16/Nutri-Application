import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import { createApp } from "../../app.ts";
import { AI_GENERATION_LIMIT } from "../../shared/ai/generationLimit.ts";
import { signAccessToken } from "../../shared/auth/accessToken.ts";
import { mentionsKeyword } from "../../shared/ai/textMatching.ts";
import type { Database, Queryable } from "../../shared/db/database.ts";
import type { MealPlan, MealPlanList } from "./types.ts";

const SECRET = "test-secret-with-at-least-32-characters";
const USER_ID = 1;
const TODAY = "2026-12-08";
const CREATED = new Date("2026-12-08T12:00:00Z");
const NEW_PLAN_ID = 10;

interface ItemRow {
  id: number;
  meal_plan_id: number;
  day_number: number;
  meal_type: string;
  description: string;
  estimated_kcal: number;
}

let hasPrerequisites = true;
let hasProfile = true;
let savedItems: ItemRow[] = [];
let savedPlan: unknown[] = [];

function plan(id: number, endDate: string) {
  return { id, start_date: "2026-11-25", end_date: endDate, generation_mode: "ai", daily_kcal_target: 2000, created_at: new Date(CREATED.getTime() - (20 - id) * 1000) };
}

const STORED_PLANS = [plan(3, "2026-12-14"), plan(2, "2026-12-10"), plan(1, "2026-12-01")];
const STORED_ITEMS: ItemRow[] = [{ id: 7, meal_plan_id: 2, day_number: 1, meal_type: "breakfast", description: "Avena", estimated_kcal: 400 }];

function saveItems(values: unknown[]): void {
  for (let index = 0; index < values.length; index += 5) {
    const [mealPlanId, dayNumber, mealType, description, kcal] = values.slice(index, index + 5) as [number, number, string, string, number];
    savedItems.push({ id: savedItems.length + 1, meal_plan_id: mealPlanId, day_number: dayNumber, meal_type: mealType, description, estimated_kcal: kcal });
  }
}

// Answers each statement of the meal plan feature by its text, like a database with one user and fixed facts.
async function execute(sql: string, values: unknown[] = []): Promise<unknown> {
  const rows = (result: unknown) => [result, []];
  if (sql.startsWith("select id from users")) return rows(values[0] === USER_ID ? [{ id: USER_ID }] : []);
  if (sql.includes("from measurements")) {
    return rows(hasPrerequisites ? [{ id: 1, weight_kg: 70, height_cm: 170, activity_level: "light", measured_at: TODAY, created_at: CREATED }] : []);
  }
  if (sql.includes("from goals")) {
    return rows(hasPrerequisites ? [{ id: 1, type: "lose_weight", target_weight_kg: 65, target_date: null, status: "active", created_at: CREATED }] : []);
  }
  if (sql.includes("from health_conditions")) {
    return rows([{ id: 1, type: "allergy", description: "Maní", severity: "severe", diagnosed_by_professional: "yes", under_treatment: null, notes: "", created_at: CREATED, updated_at: CREATED }]);
  }
  if (sql.includes("profiles")) return rows(hasProfile && values[0] === USER_ID ? [{ user_id: USER_ID, birth_date: "1990-05-01", sex: "female" }] : []);
  if (sql.includes("from pantry_items")) return rows([{ id: 1, name: "Pechuga de pollo", quantity: 500, unit: "g", category: "proteins", updated_at: CREATED }]);
  if (sql.startsWith("insert into meal_plans ")) {
    savedPlan = values;
    return rows({ insertId: NEW_PLAN_ID });
  }
  if (sql.startsWith("insert into meal_plan_items")) {
    saveItems(values);
    return rows({ affectedRows: values.length / 5 });
  }
  if (sql.includes("from meal_plans where id = ?")) {
    const [startDate, endDate, mode, , target] = savedPlan.slice(1) as [string, string, string, unknown, number];
    const found = values[0] === NEW_PLAN_ID && values[1] === USER_ID;
    return rows(found ? [{ id: NEW_PLAN_ID, start_date: startDate, end_date: endDate, generation_mode: mode, daily_kcal_target: target, created_at: CREATED }] : []);
  }
  if (sql.includes("from meal_plans where user_id = ?")) return rows(STORED_PLANS);
  if (sql.includes("from meal_plan_items i where i.meal_plan_id = ?")) return rows(savedItems.filter((item) => item.meal_plan_id === values[0]));
  if (sql.includes("from meal_plan_items i join meal_plans")) return rows(STORED_ITEMS);
  throw new Error(`Unexpected statement: ${sql}`);
}

const connection = { execute } as unknown as Queryable;
const database: Database = { connection, transactionForUser: (_userId, work) => work(connection), close: async () => {} };

let server: Server;
let baseUrl: string;
let token: string;

// Each app has its own generation limits, so a test that exhausts them does not affect the others.
async function listen(): Promise<{ server: Server; baseUrl: string }> {
  const app = createApp({ database, jwtSecret: SECRET, today: () => TODAY, ai: null, mailer: { send: async () => {} }, appUrl: "http://localhost:5173" });
  const started = await new Promise<Server>((resolve) => {
    const listening: Server = app.listen(0, "127.0.0.1", () => resolve(listening));
  });
  return { server: started, baseUrl: `http://127.0.0.1:${(started.address() as AddressInfo).port}` };
}

before(async () => {
  token = await signAccessToken(USER_ID, SECRET);
  ({ server, baseUrl } = await listen());
});

after(() => {
  server.close();
});

beforeEach(() => {
  hasPrerequisites = true;
  hasProfile = true;
  savedItems = [];
  savedPlan = [];
});

async function send<T>(method: string, path: string, body?: string, auth = true): Promise<{ status: number; body: T }> {
  const response = await fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json", ...(auth && { authorization: `Bearer ${token}` }) },
    ...(body !== undefined && { body }),
  });
  return { status: response.status, body: (await response.json()) as T };
}

interface ErrorBody {
  error: { code: string; details?: { field: string }[] };
}

describe("meal plan routes", () => {
  it("require authentication", async () => {
    for (const [method, path] of [["GET", "/api/meal-plans"], ["GET", "/api/meal-plans/1"], ["POST", "/api/meal-plans/generate"]] as const) {
      assert.equal((await send<ErrorBody>(method, path, undefined, false)).body.error.code, "UNAUTHORIZED");
    }
  });

  it("split the newest unfinished plan from the previous ones, newest first", async () => {
    const { status, body } = await send<MealPlanList>("GET", "/api/meal-plans");
    assert.equal(status, 200);
    assert.equal(body.current?.id, "3");
    assert.deepEqual(body.previous.map((previous) => previous.id), ["2", "1"]);
    assert.deepEqual(body.previous[0]?.items, [{ id: "7", dayNumber: 1, mealType: "breakfast", description: "Avena", estimatedKcal: 400 }]);
    assert.deepEqual(body.current?.items, []);
  });

  it("answer 404 for a plan of another user or an impossible id", async () => {
    assert.equal((await send<ErrorBody>("GET", "/api/meal-plans/99")).status, 404);
    assert.equal((await send<ErrorBody>("GET", "/api/meal-plans/abc")).status, 404);
  });

  it("list every missing prerequisite", async () => {
    hasPrerequisites = false;
    const { status, body } = await send<ErrorBody>("POST", "/api/meal-plans/generate");
    assert.equal(status, 409);
    assert.equal(body.error.code, "PREREQUISITES_MISSING");
    assert.deepEqual(body.error.details?.map((detail) => detail.field), ["measurement", "goal"]);
  });

});

describe("meal plan generation route", () => {
  it("saves and returns the fallback plan when AI is disabled, without the user's allergen", async () => {
    const { status, body } = await send<{ plan: MealPlan }>("POST", "/api/meal-plans/generate");
    assert.equal(status, 201);
    assert.equal(body.plan.id, String(NEW_PLAN_ID));
    assert.equal(body.plan.generationMode, "fallback");
    assert.deepEqual([body.plan.startDate, body.plan.endDate], [TODAY, "2026-12-14"]);
    assert.equal(body.plan.items.length, 28);
    assert.ok(body.plan.items.every((item) => !mentionsKeyword(item.description, "mani")));
    assert.ok(body.plan.items.some((item) => item.description.includes("Pechuga de pollo")));
  });

  it("sizes the target with the saved profile, ignores a body, and uses the neutral estimate without a profile", async () => {
    const fromProfile = await send<{ plan: MealPlan }>("POST", "/api/meal-plans/generate", '{"birthDate":"2000-01-01","sex":"male"}');
    assert.equal(fromProfile.body.plan.dailyKcalTarget, 1450);
    hasProfile = false;
    const neutral = await send<{ plan: MealPlan }>("POST", "/api/meal-plans/generate");
    assert.equal(neutral.body.plan.dailyKcalTarget, 1610);
  });
});

describe("AI generation limit", () => {
  let limited: { server: Server; baseUrl: string };

  before(async () => {
    limited = await listen();
  });

  after(() => {
    limited.server.close();
  });

  async function generate(path: string): Promise<{ status: number; retryAfter: string | null }> {
    const response = await fetch(limited.baseUrl + path, { method: "POST", headers: { authorization: `Bearer ${token}` } });
    await response.body?.cancel();
    return { status: response.status, retryAfter: response.headers.get("retry-after") };
  }

  async function exhaust(path: string, expectedStatus: number): Promise<void> {
    for (let request = 1; request <= AI_GENERATION_LIMIT.limit; request++) {
      assert.equal((await generate(path)).status, expectedStatus, `request ${request}`);
    }
  }

  it("answers 429 with Retry-After after six meal plan generations in the hour", async () => {
    await exhaust("/api/meal-plans/generate", 201);
    const blocked = await generate("/api/meal-plans/generate");
    assert.equal(blocked.status, 429);
    const retryAfter = Number(blocked.retryAfter);
    assert.ok(retryAfter > 0 && retryAfter <= AI_GENERATION_LIMIT.windowMs / 1000, `Retry-After ${blocked.retryAfter}`);
  });

  it("keeps routines in a separate bucket that also counts requests that fail", async () => {
    hasPrerequisites = false;
    await exhaust("/api/routine/generate", 409);
    assert.equal((await generate("/api/routine/generate")).status, 429);
  });
});
