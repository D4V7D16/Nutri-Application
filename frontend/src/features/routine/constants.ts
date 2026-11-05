import type { Exercise, RoutineDay } from './types'

export const ROUTINE_LENGTH_DAYS = 7

type DayTemplate = { dayLabel: string; exercises: Omit<Exercise, 'id'>[] }

export const MOCK_DAY_TEMPLATES: readonly DayTemplate[] = [
  {
    dayLabel: 'Lunes',
    exercises: [
      { name: 'Sentadillas', kind: 'reps', sets: 3, reps: 15, icon: '🏋️' },
      { name: 'Zancadas', kind: 'reps', sets: 3, reps: 12, icon: '🚶' },
      { name: 'Plancha', kind: 'duration', durationMin: 1, icon: '💪' },
    ],
  },
  {
    dayLabel: 'Martes',
    exercises: [
      { name: 'Caminata rápida', kind: 'duration', durationMin: 30, icon: '🚶' },
      { name: 'Estiramientos', kind: 'duration', durationMin: 15, icon: '🧘' },
    ],
  },
  {
    dayLabel: 'Miércoles',
    exercises: [
      { name: 'Flexiones', kind: 'reps', sets: 3, reps: 12, icon: '💪' },
      { name: 'Remo con mancuerna', kind: 'reps', sets: 3, reps: 12, icon: '🏋️' },
      { name: 'Elevaciones laterales', kind: 'reps', sets: 3, reps: 15, icon: '🏋️' },
    ],
  },
  {
    dayLabel: 'Jueves',
    exercises: [
      { name: 'Descanso activo / yoga', kind: 'duration', durationMin: 20, icon: '🧘' },
    ],
  },
  {
    dayLabel: 'Viernes',
    exercises: [
      { name: 'Sentadillas con salto', kind: 'reps', sets: 3, reps: 10, icon: '🏋️' },
      { name: 'Burpees', kind: 'reps', sets: 3, reps: 8, icon: '🔥' },
      { name: 'Abdominales', kind: 'reps', sets: 3, reps: 20, icon: '💪' },
    ],
  },
  {
    dayLabel: 'Sábado',
    exercises: [
      { name: 'Cardio libre (correr, bicicleta, nadar)', kind: 'duration', durationMin: 40, icon: '🏃' },
    ],
  },
  {
    dayLabel: 'Domingo',
    exercises: [
      { name: 'Descanso completo', kind: 'duration', durationMin: 0, icon: '😴' },
    ],
  },
]

export function buildMockDays(): RoutineDay[] {
  return MOCK_DAY_TEMPLATES.map((template, index) => ({
    dayNumber: index + 1,
    dayLabel: template.dayLabel,
    exercises: template.exercises.map((ex, ei) => ({ ...ex, id: `mock-${index}-${ei}` })),
  }))
}
