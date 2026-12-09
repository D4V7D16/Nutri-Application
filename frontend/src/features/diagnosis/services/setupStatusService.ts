import { apiRequest } from '@/shared/api'
import type { SetupStatus } from '../types'

export function fetchSetupStatus(): Promise<SetupStatus> {
  return apiRequest<SetupStatus>('/setup-status')
}
