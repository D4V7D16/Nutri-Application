import { clearToken, getErrorMessage, setToken, toFieldErrors } from '@/shared/api'
import { clearUserScopedStorage } from '@/shared/storage'
import { PERSONAL_DATA_FIELDS } from '../constants'
import { setPendingPersonalData } from '../lib/pendingPersonalData'
import { requestAccountDeletion, requestLogin, requestSignup, savePersonalData } from '../services/authService'
import type { AuthContextValue, LoginData, PersonalData, SignupData, SignupResult, User } from '../types'

async function login(data: LoginData): Promise<void> {
  const { token } = await requestLogin(data)
  setToken(token, data.remember)
}

// A failed save keeps the account; the rejected data is kept in memory to prefill the profile form this session.
async function trySavePersonalData(data: PersonalData, token: string): Promise<boolean> {
  try {
    await savePersonalData(data, token)
    return true
  } catch (error) {
    setPendingPersonalData({ draft: data, message: getErrorMessage(error), fieldErrors: toFieldErrors(error, PERSONAL_DATA_FIELDS) })
    return false
  }
}

// Stores the token (always remembered) only after the personal data attempt, so the first redirect reads the profile as saved.
async function signup({ birthDate, sex, ...account }: SignupData): Promise<SignupResult> {
  const { token } = await requestSignup(account)
  const personalDataSaved = await trySavePersonalData({ name: account.name, birthDate, sex }, token)
  setToken(token, true)
  return { personalDataSaved }
}

// Clearing the token resets the query cache and sends every private route back to login.
export function logout(): void {
  clearToken()
}

async function deleteAccount(user: User | null, password: string): Promise<void> {
  if (!user) throw new Error('deleteAccount requires an active session')
  await requestAccountDeletion(password)
  clearUserScopedStorage(user.id)
  logout()
}

export function createAuthValue(user: User | null): AuthContextValue {
  return { user, login, signup, logout, deleteAccount: (password) => deleteAccount(user, password) }
}
