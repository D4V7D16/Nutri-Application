export type ExerciseKind = 'reps' | 'duration'

export interface Exercise {
  id: string
  name: string
  kind: ExerciseKind
  sets?: number
  reps?: number
  durationMin?: number
  icon: string
}

export interface RoutineDay {
  dayNumber: number
  dayLabel: string
  exercises: Exercise[]
}

export interface Routine {
  id: string
  userId: string
  startDate: string
  endDate: string
  createdAt: string
  days: RoutineDay[]
}

export interface RoutineInput {
  userId: string
  startDate: string
  activityLevel: string
  goalType: string | null
  healthConditions: string[]
}

export type GenerateRoutine = (input: RoutineInput) => Promise<Routine>

export type RoutineStatus = 'loading' | 'ready' | 'error'
