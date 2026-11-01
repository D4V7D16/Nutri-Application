import type { ActivityLevel } from '@/features/measurements'

export type SetupTab = 'conditions' | 'measurement' | 'goal'

export type SetupMode = 'first-run' | 'editing'

export interface SetupStatus {
  conditions: boolean
  measurement: boolean
  goal: boolean
  isComplete: boolean
}

export type HealthConditionType =
  | 'allergy'
  | 'intolerance'
  | 'disease'
  | 'dietary_restriction'
  | 'physical_limitation'
  | 'pregnancy_lactation'

export type Severity = 'mild' | 'moderate' | 'severe'

export type ProfessionalConfirmation = 'yes' | 'no' | 'unsure'

export type YesNo = 'yes' | 'no'

export interface HealthCondition {
  id: string
  type: HealthConditionType
  description: string
  severity: Severity | null
  diagnosedByProfessional: ProfessionalConfirmation
  underTreatment: boolean | null
  notes: string
  createdAt: string
  updatedAt: string
}

export interface HealthConditionDraft {
  type: HealthConditionType | ''
  description: string
  severity: Severity | ''
  diagnosedByProfessional: ProfessionalConfirmation | ''
  underTreatment: YesNo | ''
  notes: string
}

export type ConditionFormError =
  | 'missing_type'
  | 'missing_description'
  | 'missing_severity'
  | 'missing_professional'
  | 'missing_treatment'

export interface HealthSetup {
  noConditionsDeclared: boolean
}

export interface HealthConditionTypeOption {
  value: HealthConditionType
  label: string
  icon: string
  suggestions: readonly string[]
}

export interface MeasurementForm {
  weightKg: string
  heightCm: string
  activityLevel: ActivityLevel | ''
}

export type MeasurementFormError = 'invalid_weight' | 'invalid_height' | 'missing_activity'

export interface BmiPreview {
  weightKg: number
  heightCm: number
  measuredAt: string | null
}

export type GoalType = 'lose_weight' | 'maintain' | 'gain_muscle'

export type GoalStatus = 'active' | 'achieved' | 'abandoned'

export type GoalOutcome = Exclude<GoalStatus, 'active'>

export interface Goal {
  id: string
  type: GoalType
  targetWeightKg: number | null
  targetDate: string | null
  status: GoalStatus
  createdAt: string
}

export interface GoalForm {
  type: GoalType | ''
  targetWeightKg: string
  targetDate: string
}

export type GoalFormError =
  | 'missing_type'
  | 'missing_measurement'
  | 'invalid_target'
  | 'target_not_below'
  | 'target_not_above'
  | 'date_not_future'

export interface GoalOption {
  value: GoalType
  title: string
  description: string
}
