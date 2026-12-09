import { QUERY_KEYS, useApiQuery } from '@/shared/api'
import { fetchSetupStatus } from '../services/setupStatusService'

// Completion of the three setup steps, computed by the backend and refreshed after every save.
export function useSetupStatus() {
  return useApiQuery(QUERY_KEYS.setupStatus, fetchSetupStatus)
}
