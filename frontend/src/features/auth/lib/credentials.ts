import type { FieldErrors } from '@/shared/api'
import { AUTH_VALIDATION_MESSAGES, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../constants'
import type { PasswordRequirement, ResetPasswordField, ResetPasswordForm, SignupField, SignupForm } from '../types'
import { getBirthDateError, getSexError } from './personalData'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isCredentialsInputValid(email: string, password: string): boolean {
  return email.includes('@') && password.trim() !== ''
}

export function getPasswordRequirements(password: string): PasswordRequirement[] {
  return [
    { id: 'length', label: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`, valid: password.length >= PASSWORD_MIN_LENGTH },
    { id: 'number', label: 'Al menos un número (0-9)', valid: /\d/.test(password) },
    { id: 'special', label: 'Al menos un carácter especial (!, @, #, etc.)', valid: /[^\p{L}\p{N}\s]/u.test(password) },
  ]
}

export function getEmailError(email: string): string | undefined {
  if (email.trim() === '') return AUTH_VALIDATION_MESSAGES.emailRequired
  return EMAIL_PATTERN.test(email.trim()) ? undefined : AUTH_VALIDATION_MESSAGES.emailInvalid
}

function getPasswordError(password: string): string | undefined {
  if (password.length > PASSWORD_MAX_LENGTH) return AUTH_VALIDATION_MESSAGES.passwordTooLong
  return getPasswordRequirements(password).every(({ valid }) => valid) ? undefined : AUTH_VALIDATION_MESSAGES.passwordWeak
}

function getConfirmPasswordError({ password, confirmPassword }: ResetPasswordForm): string | undefined {
  if (confirmPassword === '') return AUTH_VALIDATION_MESSAGES.confirmRequired
  return password === confirmPassword ? undefined : AUTH_VALIDATION_MESSAGES.passwordMismatch
}

export function validateSignupForm(form: SignupForm): FieldErrors<SignupField> {
  return {
    name: form.name.trim() === '' ? AUTH_VALIDATION_MESSAGES.nameRequired : undefined,
    email: getEmailError(form.email),
    password: getPasswordError(form.password),
    confirmPassword: getConfirmPasswordError(form),
    birthDate: getBirthDateError(form.birthDate),
    sex: getSexError(form.sex),
    acceptTerms: form.acceptTerms ? undefined : AUTH_VALIDATION_MESSAGES.termsRequired,
  }
}

// Same password rules as signup, for the reset-password form.
export function validateResetPasswordForm(form: ResetPasswordForm): FieldErrors<ResetPasswordField> {
  return { password: getPasswordError(form.password), confirmPassword: getConfirmPasswordError(form) }
}

export function hasFieldErrors(errors: FieldErrors<string>): boolean {
  return Object.values(errors).some(Boolean)
}
