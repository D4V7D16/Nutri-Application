import { getToken, subscribeToToken } from '@/shared/api'
import type { PendingPersonalData } from '../types'

let pending: PendingPersonalData | null = null
const listeners = new Set<() => void>()

function notify(): void {
  listeners.forEach((listener) => listener())
}

export function getPendingPersonalData(): PendingPersonalData | null {
  return pending
}

export function setPendingPersonalData(value: PendingPersonalData): void {
  pending = value
  notify()
}

export function clearPendingPersonalData(): void {
  if (pending === null) return
  pending = null
  notify()
}

export function subscribeToPendingPersonalData(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

subscribeToToken(() => {
  if (getToken() === null) clearPendingPersonalData()
})
