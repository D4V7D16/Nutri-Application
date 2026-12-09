import { apiRequest, invalidateQueries, QUERY_KEYS } from '@/shared/api'
import type { Measurement, MeasurementDraft } from '../types'

export async function fetchMeasurements(): Promise<Measurement[]> {
  const { measurements } = await apiRequest<{ measurements: Measurement[] }>('/measurements')
  return measurements
}

// Appends a measurement; the backend evaluates warnings and the setup status may change, so both are refreshed.
export async function createMeasurement(draft: MeasurementDraft): Promise<Measurement> {
  const saved = await apiRequest<Measurement>('/measurements', { method: 'POST', body: draft })
  invalidateQueries(QUERY_KEYS.measurements, QUERY_KEYS.warnings, QUERY_KEYS.setupStatus)
  return saved
}
