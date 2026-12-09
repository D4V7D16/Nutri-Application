import { ACTIVITY_LEVEL_OPTIONS, type ActivityLevel, type MeasurementDraft } from '@/features/measurements'
import { HEIGHT_RANGE_CM, WEIGHT_DECIMALS, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { isValidNumberInput } from '@/shared/lib/number'
import type { ProgressEntryInput } from '../types'

export function isEntryInputValid(input: ProgressEntryInput): boolean {
  return (
    input.measuredAt !== '' &&
    isValidNumberInput(input.weightKg, WEIGHT_RANGE_KG, WEIGHT_DECIMALS) &&
    isValidNumberInput(input.heightCm, HEIGHT_RANGE_CM, 0)
  )
}

export function toMeasurementDraft(input: ProgressEntryInput): MeasurementDraft {
  return {
    measuredAt: input.measuredAt,
    weightKg: Number(input.weightKg),
    heightCm: Number(input.heightCm),
    activityLevel: input.activityLevel,
  }
}

export function getActivityLabel(activityLevel: ActivityLevel): string {
  const label = ACTIVITY_LEVEL_OPTIONS.find((option) => option.value === activityLevel)?.label ?? activityLevel
  return `Actividad: ${label.toLowerCase()}`
}
