import { ListRow } from '@/shared/ui'
import type { Exercise } from '../types'

const SECONDS_PER_MINUTE = 60

// Short holds such as a plank read better in seconds; longer work in minutes.
function formatDuration(seconds: number): string {
  return seconds < SECONDS_PER_MINUTE ? `${seconds} s` : `${Math.round(seconds / SECONDS_PER_MINUTE)} min`
}

function describeExercise(ex: Exercise): string {
  if (ex.kind === 'reps' && ex.sets && ex.reps) return `${ex.sets} series × ${ex.reps} repeticiones`
  if (ex.kind === 'duration' && ex.durationSeconds) return formatDuration(ex.durationSeconds)
  return ''
}

export function ExerciseRow({ exercise }: { exercise: Exercise }) {
  return <ListRow icon={exercise.icon} title={exercise.name} subtitle={describeExercise(exercise)} />
}
