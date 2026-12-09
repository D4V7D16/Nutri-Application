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

export interface WarningList {
  warnings: Warning[]
  unreadCount: number
}
