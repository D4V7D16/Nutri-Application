import { useSyncExternalStore } from 'react'
import { getPendingPersonalData, subscribeToPendingPersonalData } from '../lib/pendingPersonalData'
import type { PendingPersonalData } from '../types'

// Personal data typed at signup that the backend rejected; it only prefills the profile form until a reload.
export function usePendingPersonalData(): PendingPersonalData | null {
  return useSyncExternalStore(subscribeToPendingPersonalData, getPendingPersonalData)
}
