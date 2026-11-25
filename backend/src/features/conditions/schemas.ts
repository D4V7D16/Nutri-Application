import { z } from "zod";
import { CONDITION_TYPE, PROFESSIONAL_CONFIRMATION, SEVERITY, type HealthConditionInput } from "./types.ts";

const LIMITS = { description: 255, notes: 300 } as const;

const commonFields = {
  description: z
    .string({ error: "Describe la condición" })
    .trim()
    .min(1, { error: "Describe la condición" })
    .max(LIMITS.description, { error: `La descripción admite máximo ${LIMITS.description} caracteres` }),
  diagnosedByProfessional: z.enum(PROFESSIONAL_CONFIRMATION, {
    error: "Indica si te lo confirmó un profesional de la salud",
  }),
  notes: z
    .string({ error: "Las notas deben ser texto" })
    .trim()
    .max(LIMITS.notes, { error: `Las notas admiten máximo ${LIMITS.notes} caracteres` })
    .nullish()
    .transform((notes) => notes ?? ""),
};

const withSeverity = z.object({
  ...commonFields,
  type: z.enum([CONDITION_TYPE.ALLERGY, CONDITION_TYPE.INTOLERANCE]),
  severity: z.enum(SEVERITY, { error: "Indica qué tan severa es" }),
});

const withTreatment = z.object({
  ...commonFields,
  type: z.enum([CONDITION_TYPE.DISEASE, CONDITION_TYPE.PHYSICAL_LIMITATION]),
  underTreatment: z.boolean({ error: "Indica si estás en tratamiento" }),
});

const basic = z.object({
  ...commonFields,
  type: z.enum([CONDITION_TYPE.DIETARY_RESTRICTION, CONDITION_TYPE.PREGNANCY_LACTATION]),
});

// Fields the chosen type does not use are dropped and stored as null.
export const conditionSchema = z
  .discriminatedUnion("type", [withSeverity, withTreatment, basic], { error: "Selecciona el tipo de condición" })
  .transform(
    (condition): HealthConditionInput => ({
      type: condition.type,
      description: condition.description,
      severity: "severity" in condition ? condition.severity : null,
      diagnosedByProfessional: condition.diagnosedByProfessional,
      underTreatment: "underTreatment" in condition ? condition.underTreatment : null,
      notes: condition.notes,
    }),
  );

export const declarationSchema = z.object({
  noConditionsDeclared: z.boolean({ error: "Indica si no tienes condiciones para registrar" }),
});
