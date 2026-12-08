import type { GoalType, HealthConditionType } from '@/features/diagnosis'
import type { ActivityLevel } from '@/features/measurements'

export type RoutineLevel = 'beginner' | 'intermediate' | 'advanced'

export type ExerciseKind = 'reps' | 'duration'

export interface Exercise {
  id: string
  name: string
  kind: ExerciseKind
  sets?: number
  reps?: number
  durationSeconds?: number
  icon: string
}

export type ExerciseTemplate = Omit<Exercise, 'id'> & { dayNumber: number }

export interface RoutineDay {
  dayNumber: number
  dayLabel: string
  exercises: Exercise[]
}

export interface Routine {
  id: string
  userId: string
  level: RoutineLevel
  startDate: string
  endDate: string
  createdAt: string
  days: RoutineDay[]
}

export interface RoutineInput {
  userId: string
  startDate: string
  activityLevel: ActivityLevel
  goalType: GoalType
  conditionTypes: HealthConditionType[]
}

export type GenerateRoutine = (input: RoutineInput) => Promise<Routine>

export type RoutineStatus = 'loading' | 'ready' | 'error'
