import type { GoalType, HealthConditionType } from '@/features/diagnosis'
import type { ActivityLevel } from '@/features/measurements'
import type { ExerciseTemplate, RoutineLevel } from './types'

export const ROUTINE_LENGTH_DAYS = 7

export const LEVEL_BY_ACTIVITY: Record<ActivityLevel, RoutineLevel> = {
  sedentary: 'beginner',
  light: 'beginner',
  moderate: 'intermediate',
  active: 'advanced',
  very_active: 'advanced',
}

export const ROUTINE_LEVEL_LABELS: Record<RoutineLevel, string> = {
  beginner: 'Nivel principiante',
  intermediate: 'Nivel intermedio',
  advanced: 'Nivel avanzado',
}

// Conditions that rule out high-impact work, so the routine stays at the beginner level.
export const LOW_IMPACT_CONDITIONS: readonly HealthConditionType[] = ['physical_limitation', 'pregnancy_lactation']

function reps(dayNumber: number, name: string, sets: number, count: number, icon: string): ExerciseTemplate {
  return { dayNumber, name, kind: 'reps', sets, reps: count, icon }
}

function timed(dayNumber: number, name: string, durationSeconds: number, icon: string): ExerciseTemplate {
  return { dayNumber, name, kind: 'duration', durationSeconds, icon }
}

// Same templates as the backend (backend/src/features/routine/routine.ts).
export const EXERCISES_BY_LEVEL: Record<RoutineLevel, readonly ExerciseTemplate[]> = {
  beginner: [
    timed(1, 'Caminata', 1800, '🚶'),
    reps(1, 'Sentadillas', 3, 10, '🏋️'),
    reps(3, 'Flexiones de rodillas', 3, 8, '💪'),
    timed(3, 'Plancha', 20, '💪'),
    timed(5, 'Estiramiento completo', 1200, '🧘'),
  ],
  intermediate: [
    timed(1, 'Trote', 1800, '🏃'),
    reps(1, 'Sentadillas', 4, 12, '🏋️'),
    reps(2, 'Flexiones', 4, 12, '💪'),
    reps(3, 'Zancadas', 3, 10, '🚶'),
    timed(4, 'Plancha', 40, '💪'),
    reps(5, 'Burpees', 3, 10, '🔥'),
  ],
  advanced: [
    timed(1, 'Carrera', 2400, '🏃'),
    reps(1, 'Sentadillas con salto', 4, 15, '🏋️'),
    reps(2, 'Flexiones diamante', 4, 15, '💪'),
    reps(3, 'Peso muerto', 4, 12, '🏋️'),
    timed(4, 'Plancha lateral', 45, '💪'),
    reps(5, 'Burpees', 4, 15, '🔥'),
    timed(6, 'HIIT', 1200, '🔥'),
  ],
}

export const EXERCISES_BY_GOAL: Record<GoalType, readonly ExerciseTemplate[]> = {
  lose_weight: [timed(6, 'Caminata rápida', 1800, '🚶')],
  maintain: [],
  gain_muscle: [reps(6, 'Remo con banda elástica', 3, 12, '🏋️')],
}

export const REST_DAY = { icon: '😴', title: 'Descanso', subtitle: 'Día de recuperación' } as const
