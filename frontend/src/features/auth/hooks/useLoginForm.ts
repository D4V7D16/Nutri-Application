import { useRef, useState } from 'react'
import { toFieldErrors, type FieldErrors } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { AUTH_MESSAGES, PERSONAL_DATA_INCOMPLETE_MESSAGE, SIGNUP_FIELDS } from '../constants'
import { useAuth } from '../context/useAuth'
import { getAuthErrorMessage } from '../lib/authErrors'
import { hasFieldErrors, isCredentialsInputValid, validateSignupForm } from '../lib/credentials'
import type { LoginMode, SignupField, SignupForm } from '../types'

const EMPTY_FORM: SignupForm = { name: '', email: '', password: '', confirmPassword: '', birthDate: '', sex: '', acceptTerms: false }

export function useLoginForm() {
  const { login, signup } = useAuth()
  const showToast = useToast()
  const [mode, setMode] = useState<LoginMode>('login')
  const [form, setForm] = useState<SignupForm>(EMPTY_FORM)
  const [isPasswordVisible, setPasswordVisible] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isSubmitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignupField>>({})
  const submittingRef = useRef(false)

  const setField = <K extends keyof SignupForm>(field: K, value: SignupForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setAuthError(null)
  }

  const changeMode = (nextMode: LoginMode) => {
    setMode(nextMode)
    setForm(EMPTY_FORM)
    setPasswordVisible(false)
    setAuthError(null)
    setFieldErrors({})
  }

  const authenticate = async (action: () => Promise<string>) => {
    if (submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    setAuthError(null)
    try {
      showToast(await action())
    } catch (error) {
      setFieldErrors(toFieldErrors(error, SIGNUP_FIELDS))
      setAuthError(getAuthErrorMessage(error))
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const submitLogin = () => {
    if (!isCredentialsInputValid(form.email, form.password)) return showToast(AUTH_MESSAGES.missingCredentials)
    void authenticate(async () => {
      await login({ email: form.email.trim(), password: form.password })
      return AUTH_MESSAGES.loggedIn
    })
  }

  const submitSignup = () => {
    const errors = validateSignupForm(form)
    setFieldErrors(errors)
    if (hasFieldErrors(errors) || form.sex === '') return
    const data = { name: form.name.trim(), email: form.email.trim(), password: form.password, birthDate: form.birthDate, sex: form.sex }
    void authenticate(async () => {
      const { personalDataSaved } = await signup(data)
      return personalDataSaved ? AUTH_MESSAGES.signedUp : PERSONAL_DATA_INCOMPLETE_MESSAGE
    })
  }

  const submitRecovery = () => {
    showToast(AUTH_MESSAGES.recoverySent)
    changeMode('login')
  }

  const submit = () => {
    if (mode === 'forgot') submitRecovery()
    else if (mode === 'signup') submitSignup()
    else submitLogin()
  }

  return {
    mode,
    form,
    fieldErrors,
    authError,
    isPasswordVisible,
    rememberMe,
    isSubmitting,
    setField,
    setRememberMe,
    togglePasswordVisibility: () => setPasswordVisible((visible) => !visible),
    changeMode,
    submit,
  }
}

export type LoginFormController = ReturnType<typeof useLoginForm>
