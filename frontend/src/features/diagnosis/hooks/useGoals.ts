import { QUERY_KEYS, useApiQuery } from '@/shared/api'
import { fetchGoals } from '../services/goalsService'

export function useGoals() {
  const query = useApiQuery(QUERY_KEYS.goals, fetchGoals)
  return { query, active: query.data?.active ?? null, history: query.data?.history ?? [] }
}
