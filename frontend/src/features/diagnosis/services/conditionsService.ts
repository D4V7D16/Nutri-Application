import { apiRequest, invalidateQueries, QUERY_KEYS } from '@/shared/api'
import type { HealthConditionInput, HealthConditionList } from '../types'

const CONDITIONS_BASE_PATH = '/health-conditions'

function conditionPath(conditionId: string): string {
  return `${CONDITIONS_BASE_PATH}/${encodeURIComponent(conditionId)}`
}

function refreshConditions(): void {
  invalidateQueries(QUERY_KEYS.healthConditions, QUERY_KEYS.setupStatus)
}

export function fetchHealthConditions(): Promise<HealthConditionList> {
  return apiRequest<HealthConditionList>(CONDITIONS_BASE_PATH)
}

// Creates or updates a condition; the backend may record new warnings for it.
export async function saveCondition(input: HealthConditionInput, conditionId: string | null): Promise<void> {
  const request = conditionId === null ? { path: CONDITIONS_BASE_PATH, method: 'POST' as const } : { path: conditionPath(conditionId), method: 'PUT' as const }
  await apiRequest(request.path, { method: request.method, body: input })
  refreshConditions()
  invalidateQueries(QUERY_KEYS.warnings)
}

export async function deleteCondition(conditionId: string): Promise<void> {
  await apiRequest(conditionPath(conditionId), { method: 'DELETE' })
  refreshConditions()
}

export async function declareNoConditions(noConditionsDeclared: boolean): Promise<void> {
  await apiRequest(`${CONDITIONS_BASE_PATH}/declaration`, { method: 'PUT', body: { noConditionsDeclared } })
  refreshConditions()
}
