import { QUERY_KEYS, useApiQuery } from '@/shared/api'
import { createMeasurement, fetchMeasurements } from '../services/measurementsService'

// Measurement history from the backend, newest first.
export function useMeasurements() {
  const query = useApiQuery(QUERY_KEYS.measurements, fetchMeasurements)
  const measurements = query.data ?? []

  return {
    query,
    measurements,
    latest: measurements[0] ?? null,
    addMeasurement: createMeasurement,
  }
}
