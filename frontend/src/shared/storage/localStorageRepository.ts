import { STORAGE_ENTITIES, STORAGE_NAMESPACE, storageKey, userScopedStorageKey, type StorageEntity } from './storageKeys'

const STORAGE_CHANGE_EVENT = 'nutrivida:storage-change'

export interface Repository<T> {
  key: string
  read: () => T
  write: (value: T) => void
  clear: () => void
  subscribe: (onChange: () => void) => () => void
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

// Corrupted or unreadable JSON falls back to the default instead of crashing the screen.
function parseOrFallback<T>(raw: string | null, fallback: () => T): T {
  if (raw === null) return fallback()
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback()
  }
}

function notifyChange(key: string): void {
  window.dispatchEvent(new CustomEvent<string>(STORAGE_CHANGE_EVENT, { detail: key }))
}

// Listens to writes from this tab (custom event) and from other tabs (native storage event).
function subscribeToKey(key: string, onChange: () => void): () => void {
  const handleLocalChange = (event: Event) => {
    if (event instanceof CustomEvent && event.detail === key) onChange()
  }
  const handleOtherTabChange = (event: StorageEvent) => {
    if (event.key === key || event.key === null) onChange()
  }
  window.addEventListener(STORAGE_CHANGE_EVENT, handleLocalChange)
  window.addEventListener('storage', handleOtherTabChange)
  return () => {
    window.removeEventListener(STORAGE_CHANGE_EVENT, handleLocalChange)
    window.removeEventListener('storage', handleOtherTabChange)
  }
}

// Reads are cached by raw string so useSyncExternalStore receives a stable snapshot.
function createRepositoryForKey<T>(key: string, fallback: () => T): Repository<T> {
  let cache: { raw: string | null; value: T } | null = null

  const read = (): T => {
    const raw = readRaw(key)
    if (cache && cache.raw === raw) return cache.value
    cache = { raw, value: parseOrFallback(raw, fallback) }
    return cache.value
  }

  const write = (value: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Could not persist "${key}"`, error)
    }
    notifyChange(key)
  }

  const clear = () => {
    localStorage.removeItem(key)
    notifyChange(key)
  }

  return { key, read, write, clear, subscribe: (onChange) => subscribeToKey(key, onChange) }
}

export function createRepository<T>(entity: StorageEntity, fallback: () => T): Repository<T> {
  return createRepositoryForKey(storageKey(entity), fallback)
}

// One memoized repository per user, so hooks get stable subscribe/read references.
export function createUserScopedRepository<T>(entity: StorageEntity, fallback: () => T): (userId: string) => Repository<T> {
  const repositories = new Map<string, Repository<T>>()
  return (userId) => {
    const existing = repositories.get(userId)
    if (existing) return existing
    const repository = createRepositoryForKey(userScopedStorageKey(entity, userId), fallback)
    repositories.set(userId, repository)
    return repository
  }
}

export function removeKeys(keys: readonly string[]): void {
  keys.forEach((key) => {
    localStorage.removeItem(key)
    notifyChange(key)
  })
}

export function listKeysWithPrefix(prefix: string): string[] {
  return Object.keys(localStorage).filter((key) => key.startsWith(prefix))
}

// Keeps the schema version so a reset never re-triggers migrations on the fresh data.
export function clearAppStorage(): void {
  const versionKey = storageKey(STORAGE_ENTITIES.schemaVersion)
  removeKeys(listKeysWithPrefix(`${STORAGE_NAMESPACE}:`).filter((key) => key !== versionKey))
}
