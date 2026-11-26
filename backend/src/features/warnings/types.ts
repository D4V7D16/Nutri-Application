export const WARNING_RULE = {
  BMI_LOW: "BMI_LOW",
  BMI_HIGH: "BMI_HIGH",
  RAPID_WEIGHT_CHANGE: "RAPID_WEIGHT_CHANGE",
  TARGET_BMI_LOW: "TARGET_BMI_LOW",
  MEDICAL_CONDITION: "MEDICAL_CONDITION",
  SEVERE_ALLERGY: "SEVERE_ALLERGY",
  PREGNANCY_LACTATION: "PREGNANCY_LACTATION",
} as const;

export type WarningRuleCode = (typeof WARNING_RULE)[keyof typeof WARNING_RULE];

export interface Warning {
  id: string;
  ruleCode: string;
  message: string;
  suggestsProfessional: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface WarningDraft {
  ruleCode: WarningRuleCode;
  dedupeKey: string;
  message: string;
  suggestsProfessional: boolean;
}

export type WarningRule<Input> = (input: Input) => WarningDraft | null;

export interface MeasurementSample {
  weightKg: number;
  heightCm: number;
  measuredAt: string;
}

export interface MeasurementRuleInput {
  current: MeasurementSample;
  previous: MeasurementSample | null;
}

export interface GoalRuleInput {
  targetWeightKg: number | null;
  heightCm: number | null;
}

export interface ConditionRuleInput {
  type: string;
  severity: string | null;
  description: string;
}
