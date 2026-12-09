import { badRequest, ERROR_CODE } from "../../shared/http/errors.ts";
import { calculateBmi, classifyBmi } from "../../shared/lib/bodyMetrics.ts";
import type { MeasurementInput } from "./schemas.ts";
import type { BmiSummary, Measurement, MeasurementDraft } from "./types.ts";

const BMI_NOTICE = "Este valor es solo una referencia y no constituye un diagnóstico.";

export function toMeasurementDraft(input: MeasurementInput, today: string): MeasurementDraft {
  const measuredAt = input.measuredAt ?? today;
  if (measuredAt > today) {
    throw badRequest(ERROR_CODE.DATE_IN_FUTURE, "La fecha de la medición no puede ser posterior a hoy");
  }
  return { weightKg: input.weightKg, heightCm: input.heightCm, activityLevel: input.activityLevel, measuredAt };
}

export function summarizeBmi({ weightKg, heightCm }: Pick<Measurement, "weightKg" | "heightCm">): BmiSummary {
  const value = calculateBmi(weightKg, heightCm);
  return { value, category: classifyBmi(value), notice: BMI_NOTICE };
}
