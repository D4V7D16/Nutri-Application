export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'

export type Mood = 'energetic' | 'good' | 'tired' | 'stressed'

export interface Measurement {
  id: string
  measuredAt: string
  weightKg: number
  heightCm: number
  activityLevel: ActivityLevel
  mood?: Mood
  createdAt: string
}

export type MeasurementDraft = Omit<Measurement, 'id' | 'createdAt'>

export interface ActivityLevelOption {
  value: ActivityLevel
  label: string
  description: string
}
