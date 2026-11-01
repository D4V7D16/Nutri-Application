import { evaluateMeasurementWarnings } from '@/features/warnings'
import { addDays, todayIsoDate } from '@/shared/lib/date'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { DEMO_MEASUREMENTS } from '../constants'
import { createMeasurement, findLatest, findPrevious } from '../lib/measurements'
import type { Measurement, MeasurementDraft } from '../types'

export const measurementsRepository = createUserScopedRepository<Measurement[]>(STORAGE_ENTITIES.measurements, () => [])

export function getLatestMeasurement(userId: string): Measurement | null {
  return findLatest(measurementsRepository(userId).read())
}

// Appends a new measurement (history is never overwritten) and evaluates the measurement warnings.
export function saveMeasurement(userId: string, draft: MeasurementDraft): Measurement {
  const repository = measurementsRepository(userId)
  const measurement = createMeasurement(draft)
  const measurements = [...repository.read(), measurement]
  repository.write(measurements)
  evaluateMeasurementWarnings(userId, { current: measurement, previous: findPrevious(measurements, measurement) })
  return measurement
}

export function seedDemoMeasurements(userId: string): void {
  const today = todayIsoDate()
  const measurements = DEMO_MEASUREMENTS.map(({ daysAgo, ...draft }) =>
    createMeasurement({ ...draft, measuredAt: addDays(today, -daysAgo) }),
  )
  measurementsRepository(userId).write(measurements)
}
