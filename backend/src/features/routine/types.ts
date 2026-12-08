import type { ConditionType } from "../conditions/types.ts";
import type { GoalType } from "../goals/types.ts";
import type { ActivityLevel } from "../measurements/types.ts";

export const ROUTINE_LEVEL = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
} as const;

export type RoutineLevel = (typeof ROUTINE_LEVEL)[keyof typeof ROUTINE_LEVEL];

export interface ExerciseTemplate {
  dayNumber: number;
  name: string;
  sets: number | null;
  reps: number | null;
  durationSeconds: number | null;
}

export interface RoutineExercise extends ExerciseTemplate {
  id: string;
}

export interface RoutineDraft {
  level: RoutineLevel;
  startDate: string;
  endDate: string;
  exercises: ExerciseTemplate[];
}

export interface Routine extends Omit<RoutineDraft, "exercises"> {
  id: string;
  createdAt: string;
  exercises: RoutineExercise[];
}

export interface RoutineFacts {
  activityLevel: ActivityLevel;
  goalType: GoalType;
  conditionTypes: ConditionType[];
}
