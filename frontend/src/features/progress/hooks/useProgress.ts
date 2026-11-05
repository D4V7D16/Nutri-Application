import { useMeasurements } from '@/features/measurements'
import { isEntryInputValid, toMeasurementDraft } from '../lib/progressEntries'
import type { ProgressEntryInput, ProgressSaveResult } from '../types'

export function useProgress(userId: string) {
  const { measurements, latest, addMeasurement } = useMeasurements(userId)

  const addEntry = (input: ProgressEntryInput): ProgressSaveResult => {
    if (!latest) return 'missing_baseline'
    if (!isEntryInputValid(input)) return 'invalid'
    addMeasurement(toMeasurementDraft(input, latest))
    return 'saved'
  }

  return {
    entries: measurements,
    currentWeightKg: latest?.weightKg ?? null,
    latestHeightCm: latest?.heightCm ?? null,
    latestActivityLevel: latest?.activityLevel ?? 'moderate',
    addEntry,
  }
}
