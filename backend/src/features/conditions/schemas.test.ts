import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { conditionSchema, declarationSchema } from "./schemas.ts";

const ALLERGY = { type: "allergy", description: "maní", severity: "severe", diagnosedByProfessional: "yes" };
const DISEASE = { type: "disease", description: "hipotiroidismo", underTreatment: false, diagnosedByProfessional: "unsure" };

function firstMessage(input: unknown): string | undefined {
  return conditionSchema.safeParse(input).error?.issues[0]?.message;
}

describe("condition schema", () => {
  it("trims text and drops the fields the type does not use", () => {
    const input = { ...ALLERGY, description: "  maní ", notes: " trazas ", underTreatment: true };
    assert.deepEqual(conditionSchema.parse(input), {
      type: "allergy",
      description: "maní",
      severity: "severe",
      diagnosedByProfessional: "yes",
      underTreatment: null,
      notes: "trazas",
    });
  });

  it("keeps the treatment answer of a disease, including false", () => {
    const condition = conditionSchema.parse({ ...DISEASE, severity: "not-a-severity" });
    assert.equal(condition.underTreatment, false);
    assert.equal(condition.severity, null);
  });

  it("accepts types without extra questions", () => {
    const condition = conditionSchema.parse({ type: "pregnancy_lactation", description: "embarazo", diagnosedByProfessional: "no" });
    assert.equal(condition.severity, null);
    assert.equal(condition.underTreatment, null);
    assert.equal(condition.notes, "");
  });

  it("reports each missing answer with the interface copy", () => {
    assert.equal(firstMessage({}), "Selecciona el tipo de condición");
    assert.equal(firstMessage(undefined), "Selecciona el tipo de condición");
    assert.equal(firstMessage({ ...ALLERGY, description: "   " }), "Describe la condición");
    assert.equal(firstMessage({ ...ALLERGY, severity: undefined }), "Indica qué tan severa es");
    assert.equal(firstMessage({ ...DISEASE, underTreatment: undefined }), "Indica si estás en tratamiento");
    assert.equal(
      firstMessage({ ...ALLERGY, diagnosedByProfessional: "" }),
      "Indica si te lo confirmó un profesional de la salud",
    );
  });

  it("enforces the text limits", () => {
    assert.equal(conditionSchema.safeParse({ ...ALLERGY, description: "x".repeat(255) }).success, true);
    assert.equal(conditionSchema.safeParse({ ...ALLERGY, description: "x".repeat(256) }).success, false);
    assert.equal(conditionSchema.safeParse({ ...ALLERGY, notes: "x".repeat(301) }).success, false);
  });

  it("only accepts a real boolean for the declaration", () => {
    assert.equal(declarationSchema.safeParse({ noConditionsDeclared: "true" }).success, false);
    assert.equal(declarationSchema.safeParse({ noConditionsDeclared: true }).success, true);
  });
});
