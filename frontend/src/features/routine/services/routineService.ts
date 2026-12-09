import { apiRequest } from '@/shared/api'
import type { Routine } from '../types'

export async function fetchCurrentRoutine(): Promise<Routine | null> {
  const { routine } = await apiRequest<{ routine: Routine | null }>('/routine')
  return routine
}

// The backend reads the inputs (measurement, goal, conditions) from the user's saved data.
export async function generateRoutine(): Promise<Routine> {
  const { routine } = await apiRequest<{ routine: Routine }>('/routine/generate', { method: 'POST' })
  return routine
}
