import { ApiError, type ApiErrorDetail } from '@/shared/api'
import { addDays, daysBetween } from '@/shared/lib/date'
import { formatLongDate, formatShortDate } from '@/shared/lib/format'
import { DEFAULT_ROUTINE_LENGTH_DAYS, PREREQUISITES_MISSING_CODE } from '../constants'
import type { Routine, RoutineDay } from '../types'

const SECONDS_PER_MINUTE = 60

// Noon avoids the UTC parse shifting YYYY-MM-DD to the previous day.
function toLocalDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00`)
}

function routineLengthInDays(routine: Routine): number {
  const length = daysBetween(routine.startDate, routine.endDate) + 1
  return Number.isFinite(length) && length > 0 ? length : DEFAULT_ROUTINE_LENGTH_DAYS
}

// One entry per calendar day of the routine, including rest days without exercises.
export function groupRoutineByDay(routine: Routine): RoutineDay[] {
  return Array.from({ length: routineLengthInDays(routine) }, (_, index) => ({
    dayNumber: index + 1,
    date: addDays(routine.startDate, index),
    exercises: routine.exercises.filter((exercise) => exercise.dayNumber === index + 1),
  }))
}

export function formatDayLabel(isoDate: string): string {
  return formatLongDate(toLocalDate(isoDate))
}

export function formatDateRange(startDate: string, endDate: string): string {
  return `Del ${formatShortDate(toLocalDate(startDate))} al ${formatShortDate(toLocalDate(endDate))}`
}

// Short holds such as a plank read better in seconds; longer work in minutes.
export function formatDuration(seconds: number): string {
  return seconds < SECONDS_PER_MINUTE ? `${seconds} s` : `${Math.round(seconds / SECONDS_PER_MINUTE)} min`
}

export function getMissingPrerequisites(error: unknown): ApiErrorDetail[] {
  return error instanceof ApiError && error.code === PREREQUISITES_MISSING_CODE ? error.details : []
}
