import type { GenerationMode } from "../../shared/ai/aiClient.ts";
import type { ConditionType, HealthCondition } from "../conditions/types.ts";
import type { GoalType } from "../goals/types.ts";
import type { ActivityLevel } from "../measurements/types.ts";
import type { Sex } from "../profile/types.ts";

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
  generationMode: GenerationMode;
  aiModel: string | null;
  exercises: ExerciseTemplate[];
}

export interface Routine extends Omit<RoutineDraft, "exercises" | "aiModel"> {
  id: string;
  createdAt: string;
  exercises: RoutineExercise[];
}

export interface RoutineFacts {
  activityLevel: ActivityLevel;
  goalType: GoalType;
  conditionTypes: ConditionType[];
}

export interface RoutineContext {
  facts: RoutineFacts;
  level: RoutineLevel;
  lowImpact: boolean;
  weightKg: number;
  heightCm: number;
  targetWeightKg: number | null;
  age: number | null;
  sex: Sex | null;
  conditions: HealthCondition[];
}
