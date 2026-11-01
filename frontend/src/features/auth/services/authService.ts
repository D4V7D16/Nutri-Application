import { daysAgoTimestamp } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { createRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { DEMO_ACCOUNT } from '../constants'
import { deriveNameFromEmail, hashPassword, normalizeEmail, toPublicUser } from '../lib/credentials'
import type { AuthResult, Credentials, Session, StoredUser, User, UserProfileUpdate } from '../types'

const usersRepository = createRepository<StoredUser[]>(STORAGE_ENTITIES.users, () => [])
const sessionRepository = createRepository<Session | null>(STORAGE_ENTITIES.session, () => null)

const INVALID_CREDENTIALS: AuthResult = { ok: false, error: 'invalid_credentials' }
const EMAIL_TAKEN: AuthResult = { ok: false, error: 'email_taken' }

interface NewUserOverrides {
  name?: string
  createdAt?: string
}

function findStoredUserByEmail(email: string): StoredUser | undefined {
  const normalized = normalizeEmail(email)
  return usersRepository.read().find((user) => user.email === normalized)
}

export async function registerUser({ email, password }: Credentials, overrides: NewUserOverrides = {}): Promise<AuthResult> {
  const normalizedEmail = normalizeEmail(email)
  if (findStoredUserByEmail(normalizedEmail)) return EMAIL_TAKEN

  const now = new Date().toISOString()
  const passwordSalt = createId()
  const user: StoredUser = {
    id: createId(),
    name: overrides.name ?? deriveNameFromEmail(normalizedEmail),
    email: normalizedEmail,
    passwordHash: await hashPassword(password, passwordSalt),
    passwordSalt,
    role: 'user',
    createdAt: overrides.createdAt ?? now,
    updatedAt: now,
    isActive: true,
  }
  usersRepository.write([...usersRepository.read(), user])
  return { ok: true, user: toPublicUser(user) }
}

// Same generic failure for unknown email and wrong password, so neither can be probed.
export async function authenticate({ email, password }: Credentials): Promise<AuthResult> {
  const stored = findStoredUserByEmail(email)
  if (!stored?.isActive) return INVALID_CREDENTIALS
  const passwordHash = await hashPassword(password, stored.passwordSalt)
  return passwordHash === stored.passwordHash ? { ok: true, user: toPublicUser(stored) } : INVALID_CREDENTIALS
}

// Returns the demo user, creating it only the first time so its data is never overwritten.
export async function ensureDemoUser(): Promise<{ user: User; created: boolean }> {
  const existing = findStoredUserByEmail(DEMO_ACCOUNT.email)
  if (existing) return { user: toPublicUser(existing), created: false }

  const result = await registerUser(DEMO_ACCOUNT, {
    name: DEMO_ACCOUNT.name,
    createdAt: daysAgoTimestamp(DEMO_ACCOUNT.daysSinceSignup),
  })
  if (!result.ok) throw new Error('The demo user could not be created')
  return { user: result.user, created: true }
}

export function updateUser(userId: string, update: UserProfileUpdate): AuthResult {
  const email = normalizeEmail(update.email)
  const owner = findStoredUserByEmail(email)
  if (owner && owner.id !== userId) return EMAIL_TAKEN

  const users = usersRepository.read()
  const current = users.find((user) => user.id === userId)
  if (!current) return INVALID_CREDENTIALS

  const updated: StoredUser = { ...current, ...update, name: update.name.trim(), email, updatedAt: new Date().toISOString() }
  usersRepository.write(users.map((user) => (user.id === userId ? updated : user)))
  return { ok: true, user: toPublicUser(updated) }
}

export function readSessionUser(): User | null {
  const session = sessionRepository.read()
  const stored = session && usersRepository.read().find((user) => user.id === session.userId)
  return stored ? toPublicUser(stored) : null
}

export function startSession(userId: string): void {
  sessionRepository.write({ userId, startedAt: new Date().toISOString() })
}

export function endSession(): void {
  sessionRepository.clear()
}
