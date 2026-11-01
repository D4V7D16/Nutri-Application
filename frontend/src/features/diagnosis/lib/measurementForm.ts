import type { Measurement, MeasurementDraft } from '@/features/measurements'
import { HEIGHT_RANGE_CM, WEIGHT_DECIMALS, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { isValidNumberInput } from '@/shared/lib/number'
import type { MeasurementForm, MeasurementFormError } from '../types'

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

export function toMeasurementDraft(form: MeasurementForm, measuredAt: string): MeasurementDraft | null {
  if (validateMeasurementForm(form) !== null || form.activityLevel === '') return null
  return {
    measuredAt,
    weightKg: Number(form.weightKg),
    heightCm: Number(form.heightCm),
    activityLevel: form.activityLevel,
  }
}
