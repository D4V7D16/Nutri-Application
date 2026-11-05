import { useRef, useState } from 'react'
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
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isPasswordVisible, setPasswordVisible] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const submittingRef = useRef(false)

const changeMode = (nextMode: LoginMode) => {
  setMode(nextMode)
  setEmail('')
  setPassword('')
  setConfirmPassword('')
  setPasswordVisible(false)
  setAuthError(null)
}


const submitCredentials = async (
  currentMode: 'login' | 'signup'
) => {
  if (submittingRef.current) return

  submittingRef.current = true
  setIsSubmitting(true)
  setAuthError(null)

  try {
    const credentials = { email, password }

    const result =
      currentMode === 'signup'
        ? await signup(credentials)
        : await login(credentials)

    if (!result.ok) {
      if (currentMode === 'login') {
        setAuthError(
          'El correo o la contraseña son incorrectos. Verifica tus datos e inténtalo nuevamente.'
        )
      } else {
        showToast(AUTH_ERROR_MESSAGES[result.error])
      }
      return
    }

    showToast(
      currentMode === 'signup'
        ? AUTH_MESSAGES.signedUp
        : AUTH_MESSAGES.loggedIn
    )
  } catch {
    if (currentMode === 'login') {
      setAuthError(
        'No se pudo procesar el inicio de sesión. Inténtalo nuevamente.'
      )
    } else {
      showToast(
        'No se pudo procesar la solicitud. Inténtalo nuevamente.'
      )
    }
  } finally {
    submittingRef.current = false
    setIsSubmitting(false)
  }
}

const submit = async () => {
  if (mode === 'forgot') {
    showToast(AUTH_MESSAGES.recoverySent)
    changeMode('login')
    return
  }

  if (!isCredentialsInputValid(email, password)) {
    showToast(AUTH_MESSAGES.missingCredentials)
    return
  }

  if (mode === 'signup') {
    if (!confirmPassword) {
      showToast('Confirma tu contraseña')
      return
    }

    if (password !== confirmPassword) {
      showToast('Las contraseñas no coinciden')
      return
    }
  }

if (mode === 'signup') {
  const validPassword =
    password.length > 8 &&
    /\d/.test(password) &&
    /[^\p{L}\p{N}\s]/u.test(password)

  if (!validPassword) {
    showToast(
      'La contraseña debe tener mínimo 9 caracteres, un número y un carácter especial'
    )
    return
  }
}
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
    confirmPassword,
    isSubmitting,
    setConfirmPassword,
    authError,
clearAuthError: () => setAuthError(null),
  }
}

export type LoginFormController = ReturnType<typeof useLoginForm>
