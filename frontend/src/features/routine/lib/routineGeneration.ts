import { addDays } from '@/shared/lib/date'
import { formatLongDate } from '@/shared/lib/format'
import { EXERCISES_BY_GOAL, EXERCISES_BY_LEVEL, LEVEL_BY_ACTIVITY, LOW_IMPACT_CONDITIONS, ROUTINE_LENGTH_DAYS } from '../constants'
import type { Exercise, ExerciseTemplate, Routine, RoutineDay, RoutineInput, RoutineLevel } from '../types'

export function resolveRoutineLevel({ activityLevel, conditionTypes }: Pick<RoutineInput, 'activityLevel' | 'conditionTypes'>): RoutineLevel {
  if (conditionTypes.some((type) => LOW_IMPACT_CONDITIONS.includes(type))) return 'beginner'
  return LEVEL_BY_ACTIVITY[activityLevel]
}

function toExercise({ dayNumber, ...exercise }: ExerciseTemplate, position: number): Exercise {
  return { ...exercise, id: `${dayNumber}-${position}` }
}

// Day 1 is the start date, so each day is labelled with its real weekday.
export function buildRoutineDays(level: RoutineLevel, input: Pick<RoutineInput, 'goalType' | 'startDate'>): RoutineDay[] {
  const templates = [...EXERCISES_BY_LEVEL[level], ...EXERCISES_BY_GOAL[input.goalType]]
  return Array.from({ length: ROUTINE_LENGTH_DAYS }, (_, index) => {
    const dayNumber = index + 1
    const exercises = templates.filter((template) => template.dayNumber === dayNumber).map(toExercise)
    return { dayNumber, dayLabel: formatLongDate(new Date(`${addDays(input.startDate, index)}T00:00:00`)), exercises }
  })
}

// A routine is current until the day after its end date; it is never shown past its week.
export function isRoutineCurrent(routine: Routine | null, today: string): routine is Routine {
  return routine !== null && routine.endDate >= today
}
