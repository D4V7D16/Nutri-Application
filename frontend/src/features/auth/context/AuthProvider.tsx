import { useSyncExternalStore, type ReactNode } from 'react'
import { getToken, QUERY_KEYS, QueryFallback, subscribeToToken, useApiQuery } from '@/shared/api'
import { Button } from '@/shared/ui'
import { AUTH_MESSAGES } from '../constants'
import { fetchCurrentUser } from '../services/authService'
import { AuthContext } from './AuthContext'
import { createAuthValue, logout } from './authActions'

interface AuthProviderProps {
  children: ReactNode
}

// The stored token is the session: without one the app is anonymous, with one the user comes from GET /auth/me.
export function AuthProvider({ children }: AuthProviderProps) {
  const token = useSyncExternalStore(subscribeToToken, getToken)
  if (!token) return <AuthContext value={createAuthValue(null)}>{children}</AuthContext>
  return <SessionProvider>{children}</SessionProvider>
}

// An expired token makes /auth/me answer 401, which clears it and falls back to the anonymous branch.
function SessionProvider({ children }: AuthProviderProps) {
  const session = useApiQuery(QUERY_KEYS.currentUser, fetchCurrentUser)
  if (session.data) return <AuthContext value={createAuthValue(session.data)}>{children}</AuthContext>

  return (
    <main className="main">
      <QueryFallback queries={[session]} loadingLabel={AUTH_MESSAGES.sessionLoading} />
      {session.error && (
        <Button variant="secondary" compact onClick={logout}>
          Cerrar sesión
        </Button>
      )}
    </main>
  )
}
