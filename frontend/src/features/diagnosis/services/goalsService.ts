import { apiRequest, invalidateQueries, QUERY_KEYS } from '@/shared/api'
import type { Goal, GoalInput, GoalList } from '../types'

export function fetchGoals(): Promise<GoalList> {
  return apiRequest<GoalList>('/goals')
}

// Creates, edits or replaces the active goal; the backend checks the target against the latest measurement.
export async function saveActiveGoal(input: GoalInput): Promise<Goal> {
  const goal = await apiRequest<Goal>('/goals/active', { method: 'PUT', body: input })
  invalidateQueries(QUERY_KEYS.goals, QUERY_KEYS.setupStatus, QUERY_KEYS.warnings)
  return goal
}
