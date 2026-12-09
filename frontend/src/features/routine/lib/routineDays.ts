import { addDays, inclusiveDayCount, toLocalDate } from '@/shared/lib/date'
import { formatLongDate } from '@/shared/lib/format'
import { DEFAULT_ROUTINE_LENGTH_DAYS } from '../constants'
import type { Routine, RoutineDay } from '../types'

const SECONDS_PER_MINUTE = 60

// One entry per calendar day of the routine, including rest days without exercises.
export function groupRoutineByDay(routine: Routine): RoutineDay[] {
  const length = inclusiveDayCount(routine.startDate, routine.endDate, DEFAULT_ROUTINE_LENGTH_DAYS)
  return Array.from({ length }, (_, index) => ({
    dayNumber: index + 1,
    date: addDays(routine.startDate, index),
    exercises: routine.exercises.filter((exercise) => exercise.dayNumber === index + 1),
  }))
}

export function formatDayLabel(isoDate: string): string {
  return formatLongDate(toLocalDate(isoDate))
}

// Short holds such as a plank read better in seconds; longer work in minutes.
export function formatDuration(seconds: number): string {
  return seconds < SECONDS_PER_MINUTE ? `${seconds} s` : `${Math.round(seconds / SECONDS_PER_MINUTE)} min`
}
