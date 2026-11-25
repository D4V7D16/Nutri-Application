import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertGoalIsValid, planGoalSave } from "./goals.ts";
import { goalSchema } from "./schemas.ts";
import type { Goal, GoalInput } from "./types.ts";

const TODAY = "2026-11-25";

function input(overrides: Partial<GoalInput> = {}): GoalInput {
  return { type: "lose_weight", targetWeightKg: 60, targetDate: null, previousOutcome: null, ...overrides };
}

function activeGoal(overrides: Partial<Goal> = {}): Goal {
  return { id: "7", type: "lose_weight", targetWeightKg: 60, targetDate: null, status: "active", createdAt: "", ...overrides };
}

describe("goal validation", () => {
  it("requires a measurement", () => {
    assert.throws(() => assertGoalIsValid(input(), null, TODAY), { status: 409, code: "MEASUREMENT_REQUIRED" });
  });

  it("requires a target below the current weight to lose weight", () => {
    assert.throws(() => assertGoalIsValid(input({ targetWeightKg: 70 }), 70, TODAY), { code: "TARGET_NOT_BELOW" });
    assert.doesNotThrow(() => assertGoalIsValid(input({ targetWeightKg: 69.9 }), 70, TODAY));
  });

  it("requires a target above the current weight to gain muscle", () => {
    const gain = input({ type: "gain_muscle", targetWeightKg: 70 });
    assert.throws(() => assertGoalIsValid(gain, 70, TODAY), { code: "TARGET_NOT_ABOVE" });
    assert.doesNotThrow(() => assertGoalIsValid(gain, 69.9, TODAY));
  });

  it("requires a target date after today", () => {
    assert.throws(() => assertGoalIsValid(input({ targetDate: TODAY }), 70, TODAY), { code: "DATE_NOT_FUTURE" });
    assert.doesNotThrow(() => assertGoalIsValid(input({ targetDate: "2026-11-26" }), 70, TODAY));
  });
});

describe("goal save plan", () => {
  it("creates when nothing is active, even if an outcome is sent", () => {
    assert.deepEqual(planGoalSave(null, input({ previousOutcome: "achieved" })), { action: "create" });
  });

  it("edits a goal of the same type in place", () => {
    assert.deepEqual(planGoalSave(activeGoal(), input()), { action: "update", goalId: 7 });
  });

  it("replaces a goal of the same type when an outcome is sent", () => {
    assert.deepEqual(planGoalSave(activeGoal(), input({ previousOutcome: "achieved" })), {
      action: "replace",
      goalId: 7,
      outcome: "achieved",
    });
  });

  it("asks for the outcome when the type changes", () => {
    const change = input({ type: "maintain", targetWeightKg: null });
    assert.throws(() => planGoalSave(activeGoal(), change), { status: 409, code: "PREVIOUS_OUTCOME_REQUIRED" });
    assert.deepEqual(planGoalSave(activeGoal(), { ...change, previousOutcome: "abandoned" }), {
      action: "replace",
      goalId: 7,
      outcome: "abandoned",
    });
  });
});

describe("goal schema", () => {
  it("drops the target weight of a maintain goal", () => {
    assert.deepEqual(goalSchema.parse({ type: "maintain", targetWeightKg: "ignored" }), {
      type: "maintain",
      targetWeightKg: null,
      targetDate: null,
      previousOutcome: null,
    });
  });

  it("requires the target weight for the other types", () => {
    assert.equal(goalSchema.safeParse({ type: "lose_weight" }).success, false);
    assert.equal(goalSchema.safeParse({ type: "gain_muscle", targetWeightKg: null }).success, false);
  });

  it("rejects unknown types, statuses and impossible dates", () => {
    assert.equal(goalSchema.safeParse({ type: "other" }).success, false);
    assert.equal(goalSchema.safeParse({ type: "maintain", previousOutcome: "active" }).success, false);
    assert.equal(goalSchema.safeParse({ type: "maintain", targetDate: "2027-02-30" }).success, false);
  });

  it("uses the interface copy for a missing type", () => {
    const result = goalSchema.safeParse({});
    assert.equal(result.error?.issues[0]?.message, "Selecciona tu objetivo principal");
  });
});
