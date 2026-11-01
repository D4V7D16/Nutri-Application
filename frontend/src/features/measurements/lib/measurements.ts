import { createId } from '@/shared/lib/id'
import type { Measurement, MeasurementDraft } from '../types'

export function createMeasurement(draft: MeasurementDraft): Measurement {
  return { ...draft, id: createId(), createdAt: new Date().toISOString() }
}

// Newest measurement date first; same-day entries keep the most recently created on top.
export function sortNewestFirst(measurements: readonly Measurement[]): Measurement[] {
  return [...measurements].sort(
    (a, b) => b.measuredAt.localeCompare(a.measuredAt) || b.createdAt.localeCompare(a.createdAt),
  )
}

export function findLatest(measurements: readonly Measurement[]): Measurement | null {
  return sortNewestFirst(measurements)[0] ?? null
}

// The measurement right before the given one in time, used to compare weight changes.
export function findPrevious(measurements: readonly Measurement[], current: Measurement): Measurement | null {
  return sortNewestFirst(measurements).find((measurement) => measurement.id !== current.id && measurement.measuredAt <= current.measuredAt) ?? null
}
