const TOKEN_STORAGE_KEY = 'nutrivida:access_token'

type StorageArea = 'localStorage' | 'sessionStorage'

const listeners = new Set<() => void>()

// Accessing web storage can throw (blocked cookies, privacy modes), so reads degrade to "no token".
function readFrom(area: StorageArea): string | null {
  try {
    return window[area].getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

function removeFrom(area: StorageArea): boolean {
  try {
    window[area].removeItem(TOKEN_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

function notifyListeners(): void {
  listeners.forEach((listener) => listener())
}

// A remembered token lives in localStorage; a session-only one in sessionStorage, gone when the browser closes.
export function getToken(): string | null {
  return readFrom('localStorage') ?? readFrom('sessionStorage')
}

export function setToken(token: string, remember: boolean): void {
  const [target, other]: [StorageArea, StorageArea] = remember ? ['localStorage', 'sessionStorage'] : ['sessionStorage', 'localStorage']
  removeFrom(other)
  window[target].setItem(TOKEN_STORAGE_KEY, token)
  notifyListeners()
}

// Notifies only when a stored token was actually removed, so repeated 401s cannot loop through listeners.
export function clearToken(): void {
  if (getToken() === null) return
  removeFrom('localStorage')
  removeFrom('sessionStorage')
  notifyListeners()
}

// Fires on changes from this tab and from other tabs (native storage event; sessionStorage never crosses tabs).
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
