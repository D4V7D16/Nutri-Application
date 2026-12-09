import { ListRow } from '@/shared/ui'
import { EXERCISE_ICONS } from '../constants'
import { formatDuration } from '../lib/routineDays'
import type { RoutineExercise } from '../types'

function describeAmount({ reps, durationSeconds }: RoutineExercise): string | null {
  if (reps !== null) return `${reps} repeticiones`
  if (durationSeconds !== null) return formatDuration(durationSeconds)
  return null
}

// "3 series × 10 repeticiones", "30 min" or "3 series × 20 s", depending on which fields the exercise has.
function describeExercise(exercise: RoutineExercise): string {
  const amount = describeAmount(exercise)
  if (exercise.sets !== null && amount) return `${exercise.sets} series × ${amount}`
  return amount ?? ''
}

export function ExerciseRow({ exercise }: { exercise: RoutineExercise }) {
  const icon = exercise.reps === null && exercise.durationSeconds !== null ? EXERCISE_ICONS.timed : EXERCISE_ICONS.reps
  return <ListRow icon={icon} title={exercise.name} subtitle={describeExercise(exercise)} />
}
