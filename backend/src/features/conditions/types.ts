export const CONDITION_TYPE = {
  ALLERGY: "allergy",
  INTOLERANCE: "intolerance",
  DISEASE: "disease",
  DIETARY_RESTRICTION: "dietary_restriction",
  PHYSICAL_LIMITATION: "physical_limitation",
  PREGNANCY_LACTATION: "pregnancy_lactation",
} as const;

export type ConditionType = (typeof CONDITION_TYPE)[keyof typeof CONDITION_TYPE];

export const SEVERITY = {
  MILD: "mild",
  MODERATE: "moderate",
  SEVERE: "severe",
} as const;

export type Severity = (typeof SEVERITY)[keyof typeof SEVERITY];

export const PROFESSIONAL_CONFIRMATION = {
  YES: "yes",
  NO: "no",
  UNSURE: "unsure",
} as const;

export type ProfessionalConfirmation = (typeof PROFESSIONAL_CONFIRMATION)[keyof typeof PROFESSIONAL_CONFIRMATION];

export interface HealthConditionInput {
  type: ConditionType;
  description: string;
  severity: Severity | null;
  diagnosedByProfessional: ProfessionalConfirmation;
  underTreatment: boolean | null;
  notes: string;
}

export interface HealthCondition extends HealthConditionInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface HealthConditionList {
  conditions: HealthCondition[];
  noConditionsDeclared: boolean;
}
