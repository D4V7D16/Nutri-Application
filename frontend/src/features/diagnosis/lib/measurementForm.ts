import type { Measurement, MeasurementDraft } from '@/features/measurements'
import { HEIGHT_RANGE_CM, WEIGHT_DECIMALS, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { isValidNumberInput } from '@/shared/lib/number'
import type { BmiPreview, MeasurementForm, MeasurementFormError } from '../types'

export function toMeasurementForm(latest: Measurement | null): MeasurementForm {
  return latest
    ? { weightKg: String(latest.weightKg), heightCm: String(latest.heightCm), activityLevel: latest.activityLevel }
    : { weightKg: '', heightCm: '', activityLevel: '' }
}

export function validateMeasurementForm(form: MeasurementForm): MeasurementFormError | null {
  if (!isValidNumberInput(form.weightKg, WEIGHT_RANGE_KG, WEIGHT_DECIMALS)) return 'invalid_weight'
  if (!isValidNumberInput(form.heightCm, HEIGHT_RANGE_CM)) return 'invalid_height'
  if (form.activityLevel === '') return 'missing_activity'
  return null
}

// Live BMI source: the typed values while they are valid and unsaved, otherwise the latest saved measurement.
export function toBmiPreview(form: MeasurementForm, latest: Measurement | null): BmiPreview | null {
  const hasValidBodySize =
    isValidNumberInput(form.weightKg, WEIGHT_RANGE_KG, WEIGHT_DECIMALS) && isValidNumberInput(form.heightCm, HEIGHT_RANGE_CM)
  const typed = { weightKg: Number(form.weightKg), heightCm: Number(form.heightCm) }
  const matchesLatest = latest !== null && latest.weightKg === typed.weightKg && latest.heightCm === typed.heightCm
  if (hasValidBodySize && !matchesLatest) return { ...typed, measuredAt: null }
  return latest && { weightKg: latest.weightKg, heightCm: latest.heightCm, measuredAt: latest.measuredAt }
}

// The measurement date is left to the backend, which records it as today.
export function toMeasurementDraft(form: MeasurementForm): MeasurementDraft | null {
  if (validateMeasurementForm(form) !== null || form.activityLevel === '') return null
  return {
    weightKg: Number(form.weightKg),
    heightCm: Number(form.heightCm),
    activityLevel: form.activityLevel,
  }
}
