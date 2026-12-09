import { ApiError, getErrorMessage } from '@/shared/api'
import { AUTH_ERROR_MESSAGES } from '../constants'

export function getAuthErrorMessage(error: unknown): string {
  return (error instanceof ApiError && AUTH_ERROR_MESSAGES[error.code]) || getErrorMessage(error)
}

export function isInvalidCredentials(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'INVALID_CREDENTIALS'
}
