import { useRef, useState } from 'react'
import { toFieldErrors, type FieldErrors } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { AUTH_MESSAGES, PERSONAL_DATA_INCOMPLETE_MESSAGE, SIGNUP_FIELDS } from '../constants'
import { useAuth } from '../context/useAuth'
import { getAuthErrorMessage, isDisclosableRecoveryError } from '../lib/authErrors'
import { getEmailError, hasFieldErrors, isCredentialsInputValid, validateSignupForm } from '../lib/credentials'
import { requestPasswordRecovery } from '../services/authService'
import type { LoginMode, SignupField, SignupForm } from '../types'

const EMPTY_FORM: SignupForm = { name: '', email: '', password: '', confirmPassword: '', birthDate: '', sex: '', acceptTerms: false }

export function useLoginForm(initialMode: LoginMode = 'login') {
  const { login, signup } = useAuth()
  const showToast = useToast()
  const [mode, setMode] = useState<LoginMode>(initialMode)
  const [form, setForm] = useState<SignupForm>(EMPTY_FORM)
  const [isPasswordVisible, setPasswordVisible] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isSubmitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignupField>>({})
  const [isRecoverySent, setRecoverySent] = useState(false)
  const submittingRef = useRef(false)

  const setField = <K extends keyof SignupForm>(field: K, value: SignupForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setAuthError(null)
    setRecoverySent(false)
  }

  const changeMode = (nextMode: LoginMode) => {
    setMode(nextMode)
    setForm(EMPTY_FORM)
    setPasswordVisible(false)
    setAuthError(null)
    setFieldErrors({})
    setRecoverySent(false)
  }

  const showError = (error: unknown) => {
    setFieldErrors(toFieldErrors(error, SIGNUP_FIELDS))
    setAuthError(getAuthErrorMessage(error))
  }

  // Runs one submission at a time, even if the button is pressed again before the state disables it.
  const runSubmission = async (action: () => Promise<void>, onError: (error: unknown) => void) => {
    if (submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    setAuthError(null)
    setRecoverySent(false)
    try {
      await action()
    } catch (error) {
      onError(error)
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const authenticate = (action: () => Promise<string>) => runSubmission(async () => showToast(await action()), showError)

  const submitLogin = () => {
    if (!isCredentialsInputValid(form.email, form.password)) return showToast(AUTH_MESSAGES.missingCredentials)
    void authenticate(async () => {
      await login({ email: form.email.trim(), password: form.password, remember: rememberMe })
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

  // Any outcome that could reveal whether the email is registered shows the same neutral confirmation.
  const submitRecovery = () => {
    const emailError = getEmailError(form.email)
    setFieldErrors({ email: emailError })
    if (emailError) return
    void runSubmission(
      async () => {
        await requestPasswordRecovery(form.email.trim())
        setRecoverySent(true)
      },
      (error) => (isDisclosableRecoveryError(error) ? showError(error) : setRecoverySent(true)),
    )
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
    isRecoverySent,
    setField,
    setRememberMe,
    togglePasswordVisibility: () => setPasswordVisible((visible) => !visible),
    changeMode,
    submit,
  }
}

export type LoginFormController = ReturnType<typeof useLoginForm>
