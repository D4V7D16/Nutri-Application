const TOKEN_STORAGE_KEY = 'nutrivida:access_token'

const listeners = new Set<() => void>()

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

function notifyListeners(): void {
  listeners.forEach((listener) => listener())
}

export function getToken(): string | null {
  return readStoredToken()
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
  notifyListeners()
}

// Notifies only when a stored token was actually removed, so repeated 401s cannot loop through listeners.
export function clearToken(): void {
  if (readStoredToken() === null) return
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  notifyListeners()
}

// Fires on changes from this tab and from other tabs (native storage event).
export function subscribeToToken(listener: () => void): () => void {
  const handleOtherTabChange = (event: StorageEvent) => {
    if (event.key === TOKEN_STORAGE_KEY || event.key === null) listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', handleOtherTabChange)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', handleOtherTabChange)
  }
}
