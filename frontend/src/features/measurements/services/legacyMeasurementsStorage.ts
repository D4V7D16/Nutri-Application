import { addDays, todayIsoDate } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { createUserScopedRepository, LEGACY_STORAGE_ENTITIES } from '@/shared/storage'
import type { Measurement, MeasurementDraft } from '../types'

// Compatibility layer for features/plan, which still reads measurements synchronously from local storage.
const legacyMeasurementsRepository = createUserScopedRepository<Measurement[]>(LEGACY_STORAGE_ENTITIES.measurements, () => [])

interface DemoMeasurement extends Omit<MeasurementDraft, 'measuredAt'> {
  daysAgo: number
}

const DEMO_MEASUREMENTS: readonly DemoMeasurement[] = [
  { daysAgo: 11, weightKg: 62, heightCm: 165, activityLevel: 'moderate' },
  { daysAgo: 4, weightKg: 61.5, heightCm: 165, activityLevel: 'moderate' },
]

function newestFirst(a: Measurement, b: Measurement): number {
  return b.measuredAt.localeCompare(a.measuredAt) || b.createdAt.localeCompare(a.createdAt)
}

export function getLatestMeasurement(userId: string): Measurement | null {
  return [...legacyMeasurementsRepository(userId).read()].sort(newestFirst)[0] ?? null
}

export function seedDemoMeasurements(userId: string): void {
  const today = todayIsoDate()
  const createdAt = new Date().toISOString()
  const measurements = DEMO_MEASUREMENTS.map(({ daysAgo, ...draft }) => ({
    ...draft,
    id: createId(),
    measuredAt: addDays(today, -daysAgo),
    createdAt,
  }))
  legacyMeasurementsRepository(userId).write(measurements)
}
