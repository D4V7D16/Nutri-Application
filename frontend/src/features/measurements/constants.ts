import type { ActivityLevelOption, MeasurementField } from './types'

export const ACTIVITY_LEVEL_OPTIONS: readonly ActivityLevelOption[] = [
  { value: 'sedentary', label: 'Sedentario', description: 'Poco o ningún ejercicio.' },
  { value: 'light', label: 'Ligero', description: '1–3 días/sem.' },
  { value: 'moderate', label: 'Moderado', description: '3–5 días/sem.' },
  { value: 'active', label: 'Activo', description: '6–7 días/sem.' },
  { value: 'very_active', label: 'Muy activo', description: 'Ejercicio intenso diario o trabajo físico.' },
]

export const MEASUREMENT_FIELDS: readonly MeasurementField[] = ['weightKg', 'heightCm', 'activityLevel', 'measuredAt']
