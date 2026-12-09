import { ApiError, getErrorMessage } from '@/shared/api'
import { AUTH_ERROR_MESSAGES } from '../constants'

export function getAuthErrorMessage(error: unknown): string {
  return (error instanceof ApiError && AUTH_ERROR_MESSAGES[error.code]) || getErrorMessage(error)
}

// Only errors that cannot reveal whether the email is registered: bad input, rate limit or no connection.
export function isDisclosableRecoveryError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.code === 'VALIDATION_ERROR' || error.code === 'TOO_MANY_REQUESTS')
}

export function isInvalidResetToken(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'INVALID_RESET_TOKEN'
}

export function isInvalidCredentials(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'INVALID_CREDENTIALS'
}
