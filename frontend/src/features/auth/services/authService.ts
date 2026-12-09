import { apiRequest } from '@/shared/api'
import type { AccountData, AuthSession, Credentials, PersonalData, User } from '../types'

export function requestLogin(credentials: Credentials): Promise<AuthSession> {
  return apiRequest<AuthSession>('/auth/login', { method: 'POST', body: credentials })
}

// Only called once the user ticked the terms checkbox, so acceptance is always sent as true.
export function requestSignup(data: AccountData): Promise<AuthSession> {
  return apiRequest<AuthSession>('/auth/register', { method: 'POST', body: { ...data, acceptTerms: true } })
}

export async function fetchCurrentUser(): Promise<User> {
  const { user } = await apiRequest<{ user: User }>('/auth/me')
  return user
}

export async function requestAccountDeletion(password: string): Promise<void> {
  await apiRequest<void>('/auth/me', { method: 'DELETE', body: { password } })
}

// Runs right after registration with the new token, before it is stored, so the redirect can depend on the outcome.
export async function savePersonalData(data: PersonalData, token: string): Promise<void> {
  await apiRequest<unknown>('/profile', { method: 'PUT', body: data, token })
}
