import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateConditionRules, evaluateGoalRules, evaluateMeasurementRules } from "./rules.ts";
import type { MeasurementSample } from "./types.ts";

const LONG_DESCRIPTION = "x".repeat(255);

function sample(weightKg: number, measuredAt = "2026-11-25", heightCm = 170): MeasurementSample {
  return { weightKg, heightCm, measuredAt };
}

function measurementCodes(current: MeasurementSample, previous: MeasurementSample | null = null): string[] {
  return evaluateMeasurementRules({ current, previous }).map((draft) => draft.ruleCode);
}

describe("measurement rules", () => {
  it("stays silent inside the reference range", () => {
    assert.deepEqual(measurementCodes(sample(65)), []);
    assert.deepEqual(measurementCodes(sample(80)), []);
  });

  it("warns below a BMI of 18.5 and not at 18.5", () => {
    assert.deepEqual(measurementCodes(sample(53)), ["BMI_LOW"]);
    assert.deepEqual(measurementCodes(sample(53.5)), []);
  });

  it("warns from a BMI of 30", () => {
    assert.deepEqual(measurementCodes(sample(86.4)), []);
    assert.deepEqual(measurementCodes(sample(86.7)), ["BMI_HIGH"]);
  });

  it("warns on more than 1 kg per week, never exactly at the limit", () => {
    assert.deepEqual(measurementCodes(sample(66.1, "2026-11-25"), sample(65, "2026-11-18")), ["RAPID_WEIGHT_CHANGE"]);
    assert.deepEqual(measurementCodes(sample(66, "2026-11-25"), sample(65, "2026-11-18")), []);
    assert.deepEqual(measurementCodes(sample(63.9, "2026-11-25"), sample(65, "2026-11-18")), ["RAPID_WEIGHT_CHANGE"]);
  });

  it("ignores changes between measurements closer than three days", () => {
    assert.deepEqual(measurementCodes(sample(70, "2026-11-25"), sample(65, "2026-11-23")), []);
    assert.deepEqual(measurementCodes(sample(70, "2026-11-25"), sample(65, "2026-11-22")), ["RAPID_WEIGHT_CHANGE"]);
  });

  it("formats numbers for Colombia and recommends a professional", () => {
    const [draft] = evaluateMeasurementRules({ current: sample(50), previous: null });
    assert.match(draft?.message ?? "", /17,3/);
    assert.equal(draft?.suggestsProfessional, true);
  });
});

describe("goal rules", () => {
  it("warns when the target weight falls below the reference range", () => {
    assert.deepEqual(
      evaluateGoalRules({ targetWeightKg: 50, heightCm: 170 }).map((draft) => draft.ruleCode),
      ["TARGET_BMI_LOW"],
    );
  });

  it("needs both a target and a height", () => {
    assert.deepEqual(evaluateGoalRules({ targetWeightKg: null, heightCm: 170 }), []);
    assert.deepEqual(evaluateGoalRules({ targetWeightKg: 50, heightCm: null }), []);
  });
});

describe("condition rules", () => {
  it("warns for diseases and pregnancy", () => {
    const codes = (type: string) =>
      evaluateConditionRules({ type, severity: null, description: "x" }).map((draft) => draft.ruleCode);
    assert.deepEqual(codes("disease"), ["MEDICAL_CONDITION"]);
    assert.deepEqual(codes("pregnancy_lactation"), ["PREGNANCY_LACTATION"]);
    assert.deepEqual(codes("dietary_restriction"), []);
  });

  it("warns only for severe allergies", () => {
    assert.deepEqual(evaluateConditionRules({ type: "allergy", severity: "moderate", description: "maní" }), []);
    assert.deepEqual(evaluateConditionRules({ type: "intolerance", severity: "severe", description: "lactosa" }), []);
  });

  it("keys severe allergies by allergen so each one warns", () => {
    const key = (description: string) =>
      evaluateConditionRules({ type: "allergy", severity: "severe", description })[0]?.dedupeKey;
    assert.equal(key("maní"), "SEVERE_ALLERGY:maní");
    assert.notEqual(key("maní"), key("mariscos"));
  });

  it("fits the column sizes with the longest description", () => {
    const [draft] = evaluateConditionRules({ type: "allergy", severity: "severe", description: LONG_DESCRIPTION });
    assert.ok((draft?.dedupeKey.length ?? Infinity) <= 300);
    assert.ok((draft?.message.length ?? Infinity) <= 500);
  });
});
