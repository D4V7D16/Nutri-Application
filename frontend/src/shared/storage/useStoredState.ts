import { useSyncExternalStore } from 'react'
import type { Repository } from './localStorageRepository'

export type StoredStateUpdater<T> = (update: (current: T) => T) => void

// Subscribes to a repository so every component reading the same key stays in sync.
export function useRepositoryValue<T>(repository: Repository<T>): T {
  return useSyncExternalStore(repository.subscribe, repository.read)
}

export function useStoredState<T>(repository: Repository<T>): [T, StoredStateUpdater<T>] {
  const value = useRepositoryValue(repository)
  const update: StoredStateUpdater<T> = (updater) => repository.write(updater(repository.read()))
  return [value, update]
}
