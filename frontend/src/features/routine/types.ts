export type RoutineLevel = 'beginner' | 'intermediate' | 'advanced'

export type GenerationMode = 'ai' | 'fallback'

export interface RoutineExercise {
  id: string
  dayNumber: number
  name: string
  sets: number | null
  reps: number | null
  durationSeconds: number | null
}

export interface Routine {
  id: string
  level: RoutineLevel
  startDate: string
  endDate: string
  createdAt: string
  generationMode: GenerationMode
  exercises: RoutineExercise[]
}

export interface RoutineDay {
  dayNumber: number
  date: string
  exercises: RoutineExercise[]
}
