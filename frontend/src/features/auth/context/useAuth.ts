import { use } from 'react'
import { useToast } from '@/shared/ui'
import { AUTH_MESSAGES } from '../constants'
import type { AuthContextValue, User } from '../types'
import { AuthContext } from './AuthContext'

export function useAuth(): AuthContextValue {
  const context = use(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

// For screens behind RequireAuth, where a missing user is a programming error.
export function useRequiredUser(): User {
  const { user } = useAuth()
  if (!user) throw new Error('useRequiredUser must be used inside a private route')
  return user
}

export function useLogout(): () => void {
  const { logout } = useAuth()
  const showToast = useToast()
  return () => {
    logout()
    showToast(AUTH_MESSAGES.loggedOut)
  }
}
