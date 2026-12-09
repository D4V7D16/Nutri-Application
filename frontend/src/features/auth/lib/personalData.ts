import { todayIsoDate } from '@/shared/lib/date'
import { AUTH_VALIDATION_MESSAGES, MAX_AGE, MIN_AGE } from '../constants'
import type { Sex } from '../types'

// Whole years lived on `today`; ISO YYYY-MM-DD strings compare chronologically.
export function calculateAge(birthDate: string, today: string = todayIsoDate()): number | null {
  if (birthDate === '' || birthDate > today) return null
  const hadBirthdayThisYear = today.slice(5) >= birthDate.slice(5)
  return Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4)) - (hadBirthdayThisYear ? 0 : 1)
}

export function getBirthDateError(birthDate: string, today: string = todayIsoDate()): string | undefined {
  if (birthDate === '') return AUTH_VALIDATION_MESSAGES.birthDateRequired
  const age = calculateAge(birthDate, today)
  return age !== null && age >= MIN_AGE && age <= MAX_AGE ? undefined : AUTH_VALIDATION_MESSAGES.birthDateOutOfRange
}

export function getSexError(sex: Sex | ''): string | undefined {
  return sex === '' ? AUTH_VALIDATION_MESSAGES.sexRequired : undefined
}
