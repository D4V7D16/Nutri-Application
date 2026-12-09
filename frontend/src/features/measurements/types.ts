export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'

export interface Measurement {
  id: string
  measuredAt: string
  weightKg: number
  heightCm: number
  activityLevel: ActivityLevel
  createdAt: string
}

export interface MeasurementDraft {
  weightKg: number
  heightCm: number
  activityLevel: ActivityLevel
  measuredAt?: string
}

export type MeasurementField = keyof MeasurementDraft

export interface ActivityLevelOption {
  value: ActivityLevel
  label: string
  description: string
}
