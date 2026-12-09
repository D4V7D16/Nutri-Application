import { apiRequest, setQueryData, QUERY_KEYS } from '@/shared/api'
import type { Warning, WarningList } from '../types'

export function fetchWarnings(): Promise<WarningList> {
  return apiRequest<WarningList>('/warnings')
}

function replaceWarning(list: WarningList | undefined, updated: Warning): WarningList {
  const warnings = (list?.warnings ?? []).map((warning) => (warning.id === updated.id ? updated : warning))
  return { warnings, unreadCount: warnings.filter((warning) => warning.readAt === null).length }
}

export async function markWarningAsRead(warningId: string): Promise<void> {
  const updated = await apiRequest<Warning>(`/warnings/${encodeURIComponent(warningId)}/read`, { method: 'PATCH' })
  setQueryData<WarningList>(QUERY_KEYS.warnings, (current) => replaceWarning(current, updated))
}

export async function markAllWarningsAsRead(): Promise<void> {
  const list = await apiRequest<WarningList>('/warnings/read', { method: 'PATCH' })
  setQueryData<WarningList>(QUERY_KEYS.warnings, () => list)
}
