import { useRepositoryValue } from '@/shared/storage'
import { sortNewestFirst } from '../lib/measurements'
import { measurementsRepository, saveMeasurement } from '../services/measurementsService'
import type { MeasurementDraft } from '../types'

export function useMeasurements(userId: string) {
  const measurements = sortNewestFirst(useRepositoryValue(measurementsRepository(userId)))

  return {
    measurements,
    latest: measurements[0] ?? null,
    addMeasurement: (draft: MeasurementDraft) => saveMeasurement(userId, draft),
  }
}
