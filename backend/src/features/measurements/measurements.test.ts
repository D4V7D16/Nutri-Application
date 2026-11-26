import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createClock } from "../../shared/lib/dates.ts";
import { summarizeBmi, toMeasurementDraft } from "./measurements.ts";
import { measurementSchema } from "./schemas.ts";

const TODAY = "2026-11-25";
const VALID = { weightKg: 61.5, heightCm: 165, activityLevel: "moderate" };

function isValid(overrides: object): boolean {
  return measurementSchema.safeParse({ ...VALID, ...overrides }).success;
}

describe("measurement schema", () => {
  it("accepts the range limits", () => {
    assert.ok(isValid({ weightKg: 30, heightCm: 100 }));
    assert.ok(isValid({ weightKg: 300, heightCm: 250 }));
  });

  it("rejects values outside the ranges", () => {
    assert.ok(!isValid({ weightKg: 29.9 }));
    assert.ok(!isValid({ weightKg: 300.1 }));
    assert.ok(!isValid({ heightCm: 99 }));
    assert.ok(!isValid({ heightCm: 251 }));
  });

  it("accepts every one-decimal weight and rejects finer ones", () => {
    const tenths = Array.from({ length: 2701 }, (_, index) => (300 + index) / 10);
    assert.ok(tenths.every((weightKg) => isValid({ weightKg })));
    assert.ok(!isValid({ weightKg: 61.55 }));
    assert.ok(!isValid({ heightCm: 165.5 }));
  });

  it("rejects text numbers, missing fields and impossible dates", () => {
    assert.ok(!isValid({ weightKg: "61.5" }));
    assert.ok(!isValid({ activityLevel: undefined }));
    assert.ok(!isValid({ measuredAt: "2026-02-30" }));
    assert.ok(!isValid({ measuredAt: "0001-01-01" }));
  });
});

describe("measurement draft", () => {
  const input = measurementSchema.parse(VALID);

  it("defaults to today and accepts past dates", () => {
    assert.equal(toMeasurementDraft(input, TODAY).measuredAt, TODAY);
    assert.equal(toMeasurementDraft({ ...input, measuredAt: "2026-11-01" }, TODAY).measuredAt, "2026-11-01");
  });

  it("rejects future dates", () => {
    assert.throws(() => toMeasurementDraft({ ...input, measuredAt: "2026-11-26" }, TODAY), { code: "DATE_IN_FUTURE" });
  });
});

describe("clock", () => {
  it("uses the application time zone instead of UTC", () => {
    const eveningInBogota = () => new Date("2026-11-26T02:30:00Z");
    assert.equal(createClock("America/Bogota", eveningInBogota)(), TODAY);
    assert.equal(createClock("UTC", eveningInBogota)(), "2026-11-26");
  });
});

describe("BMI summary", () => {
  it("rounds, classifies and includes the notice", () => {
    assert.deepEqual(summarizeBmi({ weightKg: 61.5, heightCm: 165 }), {
      value: 22.6,
      category: "normal",
      notice: "Este valor es solo una referencia y no constituye un diagnóstico.",
    });
    assert.equal(summarizeBmi({ weightKg: 50, heightCm: 170 }).category, "underweight");
    assert.equal(summarizeBmi({ weightKg: 75, heightCm: 170 }).category, "overweight");
    assert.equal(summarizeBmi({ weightKg: 90, heightCm: 170 }).category, "obesity");
  });
});
