import { apiRequest, invalidateQueries, QUERY_KEYS, setQueryData } from '@/shared/api'
import { removeCondition, upsertCondition, withNoConditionsDeclared } from '../lib/conditions'
import type { HealthCondition, HealthConditionInput, HealthConditionList } from '../types'

const CONDITIONS_BASE_PATH = '/health-conditions'

function conditionPath(conditionId: string): string {
  return `${CONDITIONS_BASE_PATH}/${encodeURIComponent(conditionId)}`
}

// Applies the confirmed change before refetching, so "Guardar y continuar" never reads the pre-save list.
function refreshConditions(update: (current: HealthConditionList | undefined) => HealthConditionList): void {
  setQueryData<HealthConditionList>(QUERY_KEYS.healthConditions, update)
  invalidateQueries(QUERY_KEYS.healthConditions, QUERY_KEYS.setupStatus)
}

export function fetchHealthConditions(): Promise<HealthConditionList> {
  return apiRequest<HealthConditionList>(CONDITIONS_BASE_PATH)
}

// Creates or updates a condition; the backend may record new warnings for it.
export async function saveCondition(input: HealthConditionInput, conditionId: string | null): Promise<void> {
  const request = conditionId === null ? { path: CONDITIONS_BASE_PATH, method: 'POST' as const } : { path: conditionPath(conditionId), method: 'PUT' as const }
  const saved = await apiRequest<HealthCondition>(request.path, { method: request.method, body: input })
  refreshConditions((current) => upsertCondition(current, saved))
  invalidateQueries(QUERY_KEYS.warnings)
}

export async function deleteCondition(conditionId: string): Promise<void> {
  await apiRequest(conditionPath(conditionId), { method: 'DELETE' })
  refreshConditions((current) => removeCondition(current, conditionId))
}

export async function declareNoConditions(noConditionsDeclared: boolean): Promise<void> {
  const saved = await apiRequest<Pick<HealthConditionList, 'noConditionsDeclared'>>(`${CONDITIONS_BASE_PATH}/declaration`, {
    method: 'PUT',
    body: { noConditionsDeclared },
  })
  refreshConditions((current) => withNoConditionsDeclared(current, saved.noConditionsDeclared))
}
