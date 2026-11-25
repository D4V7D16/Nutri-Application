import type { BmiCategory } from "../../shared/lib/bodyMetrics.ts";

export const ACTIVITY_LEVEL = {
  SEDENTARY: "sedentary",
  LIGHT: "light",
  MODERATE: "moderate",
  ACTIVE: "active",
  VERY_ACTIVE: "very_active",
} as const;

export type ActivityLevel = (typeof ACTIVITY_LEVEL)[keyof typeof ACTIVITY_LEVEL];

export interface MeasurementDraft {
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  measuredAt: string;
}

export interface Measurement extends MeasurementDraft {
  id: string;
  createdAt: string;
}

export interface BmiSummary {
  value: number;
  category: BmiCategory;
  notice: string;
}

export interface SavedMeasurement extends Measurement {
  bmi: BmiSummary;
}
