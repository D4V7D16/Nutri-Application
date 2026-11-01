import type { ActivityLevelOption, MeasurementDraft } from './types'

export const ACTIVITY_LEVEL_OPTIONS: readonly ActivityLevelOption[] = [
  { value: 'sedentary', label: 'Sedentario', description: 'Poco o ningún ejercicio.' },
  { value: 'light', label: 'Ligero', description: '1–3 días/sem.' },
  { value: 'moderate', label: 'Moderado', description: '3–5 días/sem.' },
  { value: 'active', label: 'Activo', description: '6–7 días/sem.' },
  { value: 'very_active', label: 'Muy activo', description: 'Ejercicio intenso diario o trabajo físico.' },
]

export interface DemoMeasurement extends Omit<MeasurementDraft, 'measuredAt'> {
  daysAgo: number
}

export const DEMO_MEASUREMENTS: readonly DemoMeasurement[] = [
  { daysAgo: 11, weightKg: 62, heightCm: 165, activityLevel: 'moderate' },
  { daysAgo: 4, weightKg: 61.5, heightCm: 165, activityLevel: 'moderate' },
]
