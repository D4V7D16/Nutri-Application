import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toFieldErrors, type FieldErrors } from '@/shared/api'
import { ROUTES } from '@/shared/config/routes'
import { AUTH_MESSAGES, RESET_PASSWORD_FIELDS } from '../constants'
import { useAuth } from '../context/useAuth'
import { getAuthErrorMessage, isInvalidResetToken } from '../lib/authErrors'
import { hasFieldErrors, validateResetPasswordForm } from '../lib/credentials'
import { requestPasswordReset } from '../services/authService'
import type { LoginLocationState, ResetPasswordField, ResetPasswordForm } from '../types'

const EMPTY_FORM: ResetPasswordForm = { password: '', confirmPassword: '' }

// The server revokes every earlier session on success, so any local token is dropped before going to login.
export function useResetPasswordForm() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() || null
  const [form, setForm] = useState<ResetPasswordForm>(EMPTY_FORM)
  const [isPasswordVisible, setPasswordVisible] = useState(false)
  const [isSubmitting, setSubmitting] = useState(false)
  const [isLinkInvalid, setLinkInvalid] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ResetPasswordField>>({})
  const submittingRef = useRef(false)

  const setField = (field: ResetPasswordField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setError(null)
  }

  const reset = async (resetToken: string) => {
    submittingRef.current = true
    setSubmitting(true)
    setError(null)
    try {
      await requestPasswordReset({ token: resetToken, password: form.password })
      logout()
      const state: LoginLocationState = { notice: AUTH_MESSAGES.passwordReset }
      void navigate(ROUTES.login, { replace: true, state })
    } catch (caught) {
      if (isInvalidResetToken(caught)) return setLinkInvalid(true)
      setFieldErrors(toFieldErrors(caught, RESET_PASSWORD_FIELDS))
      setError(getAuthErrorMessage(caught))
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const submit = () => {
    if (!token || submittingRef.current) return
    const errors = validateResetPasswordForm(form)
    setFieldErrors(errors)
    if (!hasFieldErrors(errors)) void reset(token)
  }

  return {
    hasToken: token !== null,
    isLinkInvalid,
    form,
    fieldErrors,
    error,
    isPasswordVisible,
    isSubmitting,
    setField,
    togglePasswordVisibility: () => setPasswordVisible((visible) => !visible),
    submit,
  }
}

export type ResetPasswordFormController = ReturnType<typeof useResetPasswordForm>
