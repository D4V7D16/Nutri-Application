import { QUERY_KEYS, useApiQuery } from '@/shared/api'
import { fetchHealthConditions } from '../services/conditionsService'

export function useHealthConditions() {
  const query = useApiQuery(QUERY_KEYS.healthConditions, fetchHealthConditions)
  return {
    query,
    conditions: query.data?.conditions ?? [],
    noConditionsDeclared: query.data?.noConditionsDeclared ?? false,
  }
}
