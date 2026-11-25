import { z } from "zod";

const APP_LOCALE = "es-CO";
const TENTHS_TOLERANCE = 1e-9;

export const WEIGHT_RANGE_KG = { min: 30, max: 300 } as const;
export const HEIGHT_RANGE_CM = { min: 100, max: 250 } as const;

export const BMI_CATEGORY = {
  UNDERWEIGHT: "underweight",
  NORMAL: "normal",
  OVERWEIGHT: "overweight",
  OBESITY: "obesity",
} as const;

export type BmiCategory = (typeof BMI_CATEGORY)[keyof typeof BMI_CATEGORY];

export const BMI_REFERENCE = {
  normalFrom: 18.5,
  overweightFrom: 25,
  obesityFrom: 30,
} as const;

// Rounded to one decimal so the displayed value and its classification never disagree.
export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function classifyBmi(bmi: number): BmiCategory {
  if (bmi < BMI_REFERENCE.normalFrom) return BMI_CATEGORY.UNDERWEIGHT;
  if (bmi < BMI_REFERENCE.overweightFrom) return BMI_CATEGORY.NORMAL;
  if (bmi < BMI_REFERENCE.obesityFrom) return BMI_CATEGORY.OVERWEIGHT;
  return BMI_CATEGORY.OBESITY;
}

function hasAtMostOneDecimal(value: number): boolean {
  const tenths = value * 10;
  return Math.abs(tenths - Math.round(tenths)) < TENTHS_TOLERANCE;
}

export function weightSchema(error: string) {
  return z
    .number({ error })
    .min(WEIGHT_RANGE_KG.min, { error })
    .max(WEIGHT_RANGE_KG.max, { error })
    .refine(hasAtMostOneDecimal, { error });
}

export function heightSchema(error: string) {
  return z.number({ error }).int({ error }).min(HEIGHT_RANGE_CM.min, { error }).max(HEIGHT_RANGE_CM.max, { error });
}

export function formatDecimal(value: number): string {
  return value.toLocaleString(APP_LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
