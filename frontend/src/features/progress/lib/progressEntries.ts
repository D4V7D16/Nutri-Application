import type { Measurement, MeasurementDraft, Mood } from '@/features/measurements'
import { WEIGHT_DECIMALS, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { isValidNumberInput } from '@/shared/lib/number'
import { BASELINE_ENTRY_LABEL, MOOD_OPTIONS } from '../constants'
import type { ProgressEntryInput } from '../types'

export function isEntryInputValid(input: ProgressEntryInput): boolean {
  return input.measuredAt !== '' && isValidNumberInput(input.weightKg, WEIGHT_RANGE_KG, WEIGHT_DECIMALS)
}

// Progress entries only ask for weight, so height and activity are carried over from the latest measurement.
export function toMeasurementDraft(input: ProgressEntryInput, latest: Measurement): MeasurementDraft {
  return {
    measuredAt: input.measuredAt,
    weightKg: Number(input.weightKg),
    heightCm: latest.heightCm,
    activityLevel: latest.activityLevel,
    mood: input.mood,
  }
}

export function getMoodLabel(mood: Mood | undefined): string {
  return MOOD_OPTIONS.find((option) => option.value === mood)?.label ?? BASELINE_ENTRY_LABEL
}
