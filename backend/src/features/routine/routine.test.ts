import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { HealthCondition } from "../conditions/types.ts";
import type { Goal } from "../goals/types.ts";
import type { Measurement } from "../measurements/types.ts";
import { buildRoutineDraft, resolveRoutineLevel, toRoutineFacts } from "./routine.ts";
import type { RoutineFacts } from "./types.ts";

const TODAY = "2026-11-25";

const MEASUREMENT: Measurement = { id: "1", weightKg: 70, heightCm: 170, activityLevel: "moderate", measuredAt: TODAY, createdAt: "" };
const GOAL: Goal = { id: "2", type: "maintain", targetWeightKg: null, targetDate: null, status: "active", createdAt: "" };

function condition(type: HealthCondition["type"]): HealthCondition {
  return { id: "3", type, description: "x", severity: null, diagnosedByProfessional: "unsure", underTreatment: null, notes: "", createdAt: "", updatedAt: "" };
}

function facts(overrides: Partial<RoutineFacts> = {}): RoutineFacts {
  return { activityLevel: "moderate", goalType: "maintain", conditionTypes: [], ...overrides };
}

describe("routine prerequisites", () => {
  it("reports every missing prerequisite", () => {
    assert.throws(() => toRoutineFacts(null, null, []), {
      status: 409,
      code: "PREREQUISITES_MISSING",
      details: [
        { field: "measurement", message: "Registra al menos una medición." },
        { field: "goal", message: "Define un objetivo activo." },
      ],
    });
  });

  it("requires an active goal", () => {
    assert.throws(() => toRoutineFacts(MEASUREMENT, null, []), { details: [{ field: "goal", message: "Define un objetivo activo." }] });
  });

  it("takes the activity level, goal and condition types from the saved data", () => {
    assert.deepEqual(toRoutineFacts(MEASUREMENT, GOAL, [condition("allergy")]), facts({ conditionTypes: ["allergy"] }));
  });
});

describe("routine level", () => {
  it("follows the activity level", () => {
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "sedentary" })), "beginner");
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "light" })), "beginner");
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "moderate" })), "intermediate");
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "active" })), "advanced");
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "very_active" })), "advanced");
  });

  it("stays at beginner with a physical limitation or pregnancy", () => {
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "very_active", conditionTypes: ["physical_limitation"] })), "beginner");
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "very_active", conditionTypes: ["pregnancy_lactation"] })), "beginner");
    assert.equal(resolveRoutineLevel(facts({ activityLevel: "very_active", conditionTypes: ["allergy"] })), "advanced");
  });
});

describe("routine draft", () => {
  it("covers seven days starting today, across a month change", () => {
    const draft = buildRoutineDraft(facts(), "2026-11-28");
    assert.equal(draft.startDate, "2026-11-28");
    assert.equal(draft.endDate, "2026-12-04");
  });

  it("adds the exercise of the active goal", () => {
    const names = (goalType: RoutineFacts["goalType"]) => buildRoutineDraft(facts({ goalType }), TODAY).exercises.map((e) => e.name);
    assert.ok(names("lose_weight").includes("Caminata rápida"));
    assert.ok(names("gain_muscle").includes("Remo con banda elástica"));
    assert.equal(names("maintain").length, names("lose_weight").length - 1);
  });

  it("gives every exercise sets and reps or a duration, ordered by day", () => {
    for (const activityLevel of ["sedentary", "moderate", "very_active"] as const) {
      const { exercises } = buildRoutineDraft(facts({ activityLevel, goalType: "gain_muscle" }), TODAY);
      assert.ok(exercises.every((e) => (e.sets !== null && e.reps !== null) || e.durationSeconds !== null));
      assert.deepEqual(exercises.map((e) => e.dayNumber), exercises.map((e) => e.dayNumber).toSorted((a, b) => a - b));
    }
  });
});
