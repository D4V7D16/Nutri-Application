import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../shared/http/errors.ts";
import type { HealthCondition } from "../conditions/types.ts";
import type { Goal } from "../goals/types.ts";
import type { Measurement } from "../measurements/types.ts";
import { toMealPlanContext } from "./mealPlan.ts";
import { ageOn, dailyKcalTarget } from "./nutrition.ts";
import { restrictedFoodsFor } from "./restrictions.ts";
import { generateMealPlanSchema } from "./schemas.ts";
import type { EnergyFacts } from "./types.ts";

const TODAY = "2026-12-08";
const MEASUREMENT: Measurement = { id: "1", weightKg: 70, heightCm: 170, activityLevel: "light", measuredAt: TODAY, createdAt: "" };
const GOAL: Goal = { id: "2", type: "lose_weight", targetWeightKg: 65, targetDate: null, status: "active", createdAt: "" };

function condition(type: HealthCondition["type"], description: string, notes = ""): HealthCondition {
  return { id: "3", type, description, severity: null, diagnosedByProfessional: "yes", underTreatment: null, notes, createdAt: "", updatedAt: "" };
}

function energy(overrides: Partial<EnergyFacts>): EnergyFacts {
  return { weightKg: 70, heightCm: 170, activityLevel: "light", goalType: "maintain", age: null, sex: null, pregnantOrLactating: false, ...overrides };
}

describe("daily kcal target", () => {
  it("uses Mifflin-St Jeor with age and sex, the activity factor and no adjustment to maintain", () => {
    assert.equal(dailyKcalTarget(energy({ weightKg: 80, heightCm: 180, age: 30, sex: "male", activityLevel: "moderate" })), 2760);
  });

  it("uses a neutral estimate (30 years, midpoint sex offset) when the profile is missing", () => {
    assert.equal(dailyKcalTarget(energy({})), 2110);
  });

  it("adds a moderate surplus to gain muscle", () => {
    assert.equal(dailyKcalTarget(energy({ weightKg: 70, heightCm: 175, age: 25, sex: "male", activityLevel: "active", goalType: "gain_muscle" })), 3190);
  });

  it("applies a moderate deficit but never goes below the safe floor", () => {
    assert.equal(dailyKcalTarget(energy({ goalType: "lose_weight", age: 30, sex: "male", activityLevel: "moderate" })), 2010);
    assert.equal(dailyKcalTarget(energy({ weightKg: 60, heightCm: 165, age: 40, sex: "female", activityLevel: "sedentary", goalType: "lose_weight" })), 1200);
    assert.equal(dailyKcalTarget(energy({ weightKg: 50, heightCm: 150, age: 60, activityLevel: "sedentary", goalType: "lose_weight" })), 1500);
  });

  it("never applies a deficit during pregnancy or lactation", () => {
    const pregnant = energy({ weightKg: 60, heightCm: 165, age: 30, sex: "female", goalType: "lose_weight", pregnantOrLactating: true });
    assert.equal(dailyKcalTarget(pregnant), dailyKcalTarget({ ...pregnant, goalType: "maintain" }));
  });
});

describe("age", () => {
  it("counts whole years and only after the birthday", () => {
    assert.equal(ageOn("1990-12-09", TODAY), 35);
    assert.equal(ageOn("1990-12-08", TODAY), 36);
  });
});

describe("meal plan context", () => {
  it("reports every missing prerequisite with the routine's details", () => {
    assert.throws(
      () => toMealPlanContext({ measurement: null, goal: null, conditions: [], pantry: [], personal: { birthDate: null, sex: null } }, TODAY),
      (error: unknown) =>
        error instanceof AppError &&
        error.status === 409 &&
        error.code === "PREREQUISITES_MISSING" &&
        error.details?.map((detail) => detail.field).join(",") === "measurement,goal",
    );
  });

  it("uses age and sex when they are sent and rejects a birth date that is not in the past", () => {
    const facts = { measurement: MEASUREMENT, goal: GOAL, conditions: [], pantry: [] };
    const context = toMealPlanContext({ ...facts, personal: { birthDate: "1996-01-15", sex: "female" } }, TODAY);
    assert.deepEqual([context.energy.age, context.energy.sex, context.targetWeightKg], [30, "female", 65]);
    assert.throws(
      () => toMealPlanContext({ ...facts, personal: { birthDate: TODAY, sex: null } }, TODAY),
      (error: unknown) => error instanceof AppError && error.status === 400 && error.details?.[0]?.field === "birthDate",
    );
  });

  it("marks pregnancy or lactation from the conditions", () => {
    const context = toMealPlanContext(
      { measurement: MEASUREMENT, goal: GOAL, conditions: [condition("pregnancy_lactation", "Embarazo")], pantry: [], personal: { birthDate: null, sex: null } },
      TODAY,
    );
    assert.equal(context.energy.pregnantOrLactating, true);
  });
});

describe("restricted foods", () => {
  it("maps allergies and intolerances to their foods and keeps the described words", () => {
    const foods = restrictedFoodsFor([condition("allergy", "Alergia severa al maní"), condition("intolerance", "Intolerancia a la lactosa")]);
    for (const food of ["mani", "cacahuate", "leche", "queso", "yogur", "lactosa"]) assert.ok(foods.includes(food), food);
    assert.ok(!foods.includes("alergia") && !foods.includes("severa") && !foods.includes("al"));
  });

  it("maps celiac disease and notes, but never the words of a disease description", () => {
    const foods = restrictedFoodsFor([condition("disease", "Enfermedad celíaca"), condition("disease", "Diabetes tipo 2", "evitar el maní")]);
    assert.ok(foods.includes("trigo") && foods.includes("avena") && foods.includes("mani"));
    assert.ok(!foods.includes("diabetes") && !foods.includes("enfermedad"));
  });

  it("maps dietary restrictions such as vegan diets", () => {
    const foods = restrictedFoodsFor([condition("dietary_restriction", "Vegana")]);
    for (const food of ["carne", "pollo", "pescado", "huevo", "leche", "miel"]) assert.ok(foods.includes(food), food);
  });
});

describe("generate body", () => {
  it("accepts no body, nulls, or a full profile and rejects invalid values", () => {
    assert.deepEqual(generateMealPlanSchema.parse(undefined), { birthDate: null, sex: null });
    assert.deepEqual(generateMealPlanSchema.parse({ birthDate: null }), { birthDate: null, sex: null });
    assert.deepEqual(generateMealPlanSchema.parse({ birthDate: "1990-05-01", sex: "male" }), { birthDate: "1990-05-01", sex: "male" });
    assert.equal(generateMealPlanSchema.safeParse({ birthDate: "01/05/1990" }).success, false);
    assert.equal(generateMealPlanSchema.safeParse({ sex: "other" }).success, false);
  });
});
