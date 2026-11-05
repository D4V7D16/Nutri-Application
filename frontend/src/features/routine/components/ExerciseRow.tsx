import { ListRow } from '@/shared/ui'
import type { Exercise } from '../types'

function describeExercise(ex: Exercise): string {
  if (ex.kind === 'reps' && ex.sets && ex.reps) return `${ex.sets} series × ${ex.reps} repeticiones`
  if (ex.kind === 'duration' && ex.durationMin) return `${ex.durationMin} min`
  return 'Descanso'
}

export function ExerciseRow({ exercise }: { exercise: Exercise }) {
  return <ListRow icon={exercise.icon} title={exercise.name} subtitle={describeExercise(exercise)} />
}
