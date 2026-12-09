import { useEffect, useSyncExternalStore } from 'react'
import { ApiError } from './httpClient'
import { getToken, subscribeToToken } from './tokenStore'

type QueryStatus = 'loading' | 'success' | 'error'

interface QueryState<T> {
  status: QueryStatus
  data: T | undefined
  error: ApiError | null
}

export interface QueryResult<T> {
  data: T | undefined
  error: ApiError | null
  isLoading: boolean
  reload: () => void
}

interface QueryEntry {
  state: QueryState<unknown>
  fetcher: () => Promise<unknown>
  version: number
  inFlight: boolean
  stale: boolean
  listeners: Set<() => void>
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => QueryState<unknown>
}

const INITIAL_STATE: QueryState<never> = { status: 'loading', data: undefined, error: null }

const entries = new Map<string, QueryEntry>()

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  console.error(error)
  return new ApiError(0, 'UNEXPECTED_ERROR', 'Ocurrió un error inesperado. Inténtalo de nuevo.')
}

function setState(entry: QueryEntry, patch: Partial<QueryState<unknown>>): void {
  entry.state = { ...entry.state, ...patch }
  entry.listeners.forEach((listener) => listener())
}

// Stable subscribe/getSnapshot per key, so useSyncExternalStore never resubscribes on re-render.
function createEntry(fetcher: () => Promise<unknown>): QueryEntry {
  const entry: QueryEntry = {
    state: INITIAL_STATE,
    fetcher,
    version: 0,
    inFlight: false,
    stale: true,
    listeners: new Set(),
    subscribe: (listener) => {
      entry.listeners.add(listener)
      return () => entry.listeners.delete(listener)
    },
    getSnapshot: () => entry.state,
  }
  return entry
}

function ensureEntry(key: string, fetcher: () => Promise<unknown>): QueryEntry {
  const existing = entries.get(key)
  if (existing) {
    existing.fetcher = fetcher
    return existing
  }
  const entry = createEntry(fetcher)
  entries.set(key, entry)
  return entry
}

// Only the newest request may write its result, so an invalidation during a fetch never shows outdated data.
function load(entry: QueryEntry): void {
  const version = ++entry.version
  entry.inFlight = true
  entry.stale = false
  if (entry.state.status === 'error') setState(entry, { status: 'loading', error: null })
  entry.fetcher().then(
    (data) => {
      if (version !== entry.version) return
      entry.inFlight = false
      setState(entry, { status: 'success', data, error: null })
    },
    (error: unknown) => {
      if (version !== entry.version) return
      entry.inFlight = false
      setState(entry, entry.state.data === undefined ? { status: 'error', error: toApiError(error) } : { error: toApiError(error) })
    },
  )
}

// Cached server state shared by every component reading the same key; stale or missing data is fetched on mount.
export function useApiQuery<T>(key: string, fetcher: () => Promise<T>): QueryResult<T> {
  const entry = ensureEntry(key, fetcher)
  const state = useSyncExternalStore(entry.subscribe, entry.getSnapshot) as QueryState<T>

  useEffect(() => {
    if (!entry.inFlight && entry.stale) load(entry)
  }, [entry])

  return {
    data: state.data,
    error: state.status === 'error' ? state.error : null,
    isLoading: state.status === 'loading',
    reload: () => load(entry),
  }
}

// Marks the keys as stale; keys on screen refetch now, the rest on their next mount.
export function invalidateQueries(...keys: readonly string[]): void {
  keys.forEach((key) => {
    const entry = entries.get(key)
    if (!entry) return
    entry.stale = true
    if (entry.listeners.size > 0) load(entry)
  })
}

export function setQueryData<T>(key: string, update: (current: T | undefined) => T): void {
  const entry = entries.get(key)
  if (!entry) return
  entry.version += 1
  entry.inFlight = false
  setState(entry, { status: 'success', data: update(entry.state.data as T | undefined), error: null })
}

export function invalidateAllQueries(): void {
  invalidateQueries(...entries.keys())
}

// Drops every cached response when the session changes, so one account never sees another account's data.
function resetAllQueries(): void {
  const hasSession = getToken() !== null
  entries.forEach((entry) => {
    entry.version += 1
    entry.inFlight = false
    entry.stale = true
    setState(entry, INITIAL_STATE)
    if (hasSession && entry.listeners.size > 0) load(entry)
  })
}

subscribeToToken(resetAllQueries)
