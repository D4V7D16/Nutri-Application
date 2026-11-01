import { useState } from 'react'
import { useToast } from '@/shared/ui'
import { AUTH_ERROR_MESSAGES, AUTH_MESSAGES } from '../constants'
import { useAuth } from '../context/useAuth'
import { isCredentialsInputValid } from '../lib/credentials'
import type { LoginMode } from '../types'

export function useLoginForm() {
  const { login, signup, loginDemo } = useAuth()
  const showToast = useToast()
  const [mode, setMode] = useState<LoginMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isPasswordVisible, setPasswordVisible] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const changeMode = (nextMode: LoginMode) => {
    setMode(nextMode)
    setEmail('')
  }

  const submitCredentials = async (currentMode: 'login' | 'signup') => {
    const credentials = { email, password }
    const result = currentMode === 'signup' ? await signup(credentials) : await login(credentials)
    if (!result.ok) return showToast(AUTH_ERROR_MESSAGES[result.error])
    showToast(currentMode === 'signup' ? AUTH_MESSAGES.signedUp : AUTH_MESSAGES.loggedIn)
  }

  const submit = async () => {
    if (mode === 'forgot') {
      showToast(AUTH_MESSAGES.recoverySent)
      changeMode('login')
      return
    }
    if (!isCredentialsInputValid(email, password)) return showToast(AUTH_MESSAGES.missingCredentials)
    await submitCredentials(mode)
  }

  const enterDemo = async () => {
    await loginDemo()
    showToast(AUTH_MESSAGES.demoEntered)
  }

  return {
    mode,
    email,
    password,
    isPasswordVisible,
    rememberMe,
    setEmail,
    setPassword,
    setRememberMe,
    togglePasswordVisibility: () => setPasswordVisible((visible) => !visible),
    changeMode,
    submit,
    enterDemo,
  }
}

export type LoginFormController = ReturnType<typeof useLoginForm>
