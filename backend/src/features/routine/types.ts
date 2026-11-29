export const ROUTINE_LEVEL = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
} as const;

export type RoutineLevel = (typeof ROUTINE_LEVEL)[keyof typeof ROUTINE_LEVEL];

export interface RoutineExercise {
  id: string;
  dayNumber: number;
  name: string;
  sets: number | null;
  reps: number | null;
  durationSeconds: number | null;
}

export interface Routine {
  id: string;
  level: RoutineLevel;
  startDate: string;
  endDate: string;
  createdAt: string;
  exercises: RoutineExercise[];
}
