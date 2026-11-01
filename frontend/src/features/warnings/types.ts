export type WarningRuleCode =
  | 'BMI_LOW'
  | 'BMI_HIGH'
  | 'RAPID_WEIGHT_CHANGE'
  | 'TARGET_BMI_LOW'
  | 'MEDICAL_CONDITION'
  | 'SEVERE_ALLERGY'
  | 'PREGNANCY_LACTATION'

export interface Warning {
  id: string
  ruleCode: WarningRuleCode
  message: string
  suggestsProfessional: boolean
  readAt: string | null
  createdAt: string
}

export type WarningDraft = Pick<Warning, 'ruleCode' | 'message' | 'suggestsProfessional'>

export type WarningRule<Input> = (input: Input) => WarningDraft | null

export interface MeasurementSample {
  weightKg: number
  heightCm: number
  measuredAt: string
}

export interface MeasurementRuleInput {
  current: MeasurementSample
  previous: MeasurementSample | null
}

export interface GoalRuleInput {
  targetWeightKg: number | null
  heightCm: number | null
}

// Structural input so this feature does not depend on the diagnosis types.
export interface ConditionRuleInput {
  type: string
  severity: string | null
  description: string
}
