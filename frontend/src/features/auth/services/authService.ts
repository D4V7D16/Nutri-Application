import { apiRequest } from '@/shared/api'
import type { AccountData, AuthSession, LoginData, PasswordResetData, PersonalData, User } from '../types'

export function requestLogin(data: LoginData): Promise<AuthSession> {
  return apiRequest<AuthSession>('/auth/login', { method: 'POST', body: data })
}

// Only called once the user ticked the terms checkbox, so acceptance is always sent as true.
export function requestSignup(data: AccountData): Promise<AuthSession> {
  return apiRequest<AuthSession>('/auth/register', { method: 'POST', body: { ...data, acceptTerms: true } })
}

export async function fetchCurrentUser(): Promise<User> {
  const { user } = await apiRequest<{ user: User }>('/auth/me')
  return user
}

// The server answers the same for registered and unknown emails, so the result never reveals an account.
export async function requestPasswordRecovery(email: string): Promise<void> {
  await apiRequest<unknown>('/auth/password/forgot', { method: 'POST', body: { email } })
}

export async function requestPasswordReset(data: PasswordResetData): Promise<void> {
  await apiRequest<void>('/auth/password/reset', { method: 'POST', body: data })
}

export async function requestAccountDeletion(password: string): Promise<void> {
  await apiRequest<void>('/auth/me', { method: 'DELETE', body: { password } })
}

// Runs right after registration with the new token, before it is stored, so the redirect can depend on the outcome.
export async function savePersonalData(data: PersonalData, token: string): Promise<void> {
  await apiRequest<unknown>('/profile', { method: 'PUT', body: data, token })
}
