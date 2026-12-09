
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { clearAppStorage } from '@/shared/storage'
import {
  authenticate,
  endSession,
  ensureDemoUser,
  readSessionUser,
  registerUser,
  startSession,
  updateUser,
} from '../services/authService'
import type {
  AuthContextValue,
  AuthResult,
  Credentials,
  User,
  UserProfileUpdate,
} from '../types'
import { AuthContext } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
  onDemoUserCreated?: (userId: string) => Promise<void>
}

export function AuthProvider({
  children,
  onDemoUserCreated,
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => readSessionUser())

  const signIn = (result: AuthResult): AuthResult => {
    if (result.ok) {
      startSession(result.user.id)
      setUser(result.user)
    }

    return result
  }

  const loginDemo = useCallback(async () => {
    const { user: demoUser, created } = await ensureDemoUser()

    if (created) {
      await onDemoUserCreated?.(demoUser.id)
    }

    signIn({ ok: true, user: demoUser })
  }, [onDemoUserCreated])

  useEffect(() => {
    void loginDemo()
  }, [loginDemo])

  const updateProfile = (
    update: UserProfileUpdate,
  ): AuthResult => {
    if (!user) {
      throw new Error('updateProfile requires an active session')
    }

    const result = updateUser(user.id, update)

    if (result.ok) {
      setUser(result.user)
    }

    return result
  }

  const logout = () => {
    endSession()
    setUser(null)
  }

  const resetAllData = () => {
    clearAppStorage()
    setUser(null)
  }

  const value: AuthContextValue = {
    user,
    login: async (credentials: Credentials) =>
      signIn(await authenticate(credentials)),
    signup: async (credentials: Credentials) =>
      signIn(await registerUser(credentials)),
    loginDemo,
    logout,
    updateProfile,
    resetAllData,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
