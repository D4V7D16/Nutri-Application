import { useSyncExternalStore } from 'react'
import { getPendingPersonalData, subscribeToPendingPersonalData } from '../lib/pendingPersonalData'
import type { PendingPersonalData } from '../types'

// Personal data typed at signup that the backend rejected; the profile page shows it so the user can fix it.
export function usePendingPersonalData(): PendingPersonalData | null {
  return useSyncExternalStore(subscribeToPendingPersonalData, getPendingPersonalData)
}
