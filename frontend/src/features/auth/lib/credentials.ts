import { sha256Hex } from '@/shared/lib/crypto'
import type { StoredUser, User } from '../types'

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function deriveNameFromEmail(email: string): string {
  return email.split('@')[0]
}

export function isCredentialsInputValid(email: string, password: string): boolean {
  return email.includes('@') && password.trim() !== ''
}

// Salted SHA-256 so the plain password never reaches storage; this is a demo, not a production KDF.
export function hashPassword(password: string, salt: string): Promise<string> {
  return sha256Hex(`${salt}:${password}`)
}

export function toPublicUser(stored: StoredUser): User {
  const { id, name, email, role, createdAt, updatedAt, isActive } = stored
  return { id, name, email, role, createdAt, updatedAt, isActive }
}
