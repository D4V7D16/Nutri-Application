import { GENERATION_MODE } from "../../shared/ai/aiClient.ts";
import { AppError, ERROR_CODE, type ErrorDetail } from "../../shared/http/errors.ts";
import { addDays } from "../../shared/lib/dates.ts";
import { CONDITION_TYPE, type ConditionType, type HealthCondition } from "../conditions/types.ts";
import { GOAL_TYPE, type Goal, type GoalType } from "../goals/types.ts";
import { plausibleAge } from "../mealPlans/nutrition.ts";
import { ACTIVITY_LEVEL, type ActivityLevel, type Measurement } from "../measurements/types.ts";
import type { Profile } from "../profile/types.ts";
import { ROUTINE_LEVEL, type ExerciseTemplate, type RoutineContext, type RoutineDraft, type RoutineFacts, type RoutineLevel } from "./types.ts";

export const ROUTINE_LENGTH_DAYS = 7;

const MISSING_PREREQUISITES: Record<"measurement" | "goal", ErrorDetail> = {
  measurement: { field: "measurement", message: "Registra al menos una medición." },
  goal: { field: "goal", message: "Define un objetivo activo." },
};

const LEVEL_BY_ACTIVITY: Record<ActivityLevel, RoutineLevel> = {
  [ACTIVITY_LEVEL.SEDENTARY]: ROUTINE_LEVEL.BEGINNER,
  [ACTIVITY_LEVEL.LIGHT]: ROUTINE_LEVEL.BEGINNER,
  [ACTIVITY_LEVEL.MODERATE]: ROUTINE_LEVEL.INTERMEDIATE,
  [ACTIVITY_LEVEL.ACTIVE]: ROUTINE_LEVEL.ADVANCED,
  [ACTIVITY_LEVEL.VERY_ACTIVE]: ROUTINE_LEVEL.ADVANCED,
};

// Conditions that rule out high-impact work, so the routine stays at the beginner level.
const LOW_IMPACT_CONDITIONS: readonly ConditionType[] = [CONDITION_TYPE.PHYSICAL_LIMITATION, CONDITION_TYPE.PREGNANCY_LACTATION];

function exercise(dayNumber: number, name: string, work: { sets?: number; reps?: number; durationSeconds?: number }): ExerciseTemplate {
  return { dayNumber, name, sets: work.sets ?? null, reps: work.reps ?? null, durationSeconds: work.durationSeconds ?? null };
}

const EXERCISES_BY_LEVEL: Record<RoutineLevel, readonly ExerciseTemplate[]> = {
  [ROUTINE_LEVEL.BEGINNER]: [
    exercise(1, "Caminata", { durationSeconds: 1800 }),
    exercise(1, "Sentadillas", { sets: 3, reps: 10 }),
    exercise(3, "Flexiones de rodillas", { sets: 3, reps: 8 }),
    exercise(3, "Plancha", { sets: 3, durationSeconds: 20 }),
    exercise(5, "Estiramiento completo", { durationSeconds: 1200 }),
  ],
  [ROUTINE_LEVEL.INTERMEDIATE]: [
    exercise(1, "Trote", { durationSeconds: 1800 }),
    exercise(1, "Sentadillas", { sets: 4, reps: 12 }),
    exercise(2, "Flexiones", { sets: 4, reps: 12 }),
    exercise(3, "Zancadas", { sets: 3, reps: 10 }),
    exercise(4, "Plancha", { sets: 3, durationSeconds: 40 }),
    exercise(5, "Burpees", { sets: 3, reps: 10 }),
  ],
  [ROUTINE_LEVEL.ADVANCED]: [
    exercise(1, "Carrera", { durationSeconds: 2400 }),
    exercise(1, "Sentadillas con salto", { sets: 4, reps: 15 }),
    exercise(2, "Flexiones diamante", { sets: 4, reps: 15 }),
    exercise(3, "Peso muerto", { sets: 4, reps: 12 }),
    exercise(4, "Plancha lateral", { sets: 3, durationSeconds: 45 }),
    exercise(5, "Burpees", { sets: 4, reps: 15 }),
    exercise(6, "HIIT", { durationSeconds: 1200 }),
  ],
};

const EXERCISES_BY_GOAL: Record<GoalType, readonly ExerciseTemplate[]> = {
  [GOAL_TYPE.LOSE_WEIGHT]: [exercise(6, "Caminata rápida", { durationSeconds: 1800 })],
  [GOAL_TYPE.MAINTAIN]: [],
  [GOAL_TYPE.GAIN_MUSCLE]: [exercise(6, "Remo con banda elástica", { sets: 3, reps: 12 })],
};

// HU-13 shares the HU-11 prerequisites; every missing one is reported, not just the first.
function requirePrerequisites(measurement: Measurement | null, goal: Goal | null): { measurement: Measurement; goal: Goal } {
  if (!measurement || !goal) {
    const details = [!measurement && MISSING_PREREQUISITES.measurement, !goal && MISSING_PREREQUISITES.goal].filter((detail) => detail !== false);
    throw new AppError(409, ERROR_CODE.PREREQUISITES_MISSING, details.map((detail) => detail.message).join(" "), details);
  }
  return { measurement, goal };
}

export function toRoutineFacts(measurement: Measurement | null, goal: Goal | null, conditions: readonly HealthCondition[]): RoutineFacts {
  const required = requirePrerequisites(measurement, goal);
  return {
    activityLevel: required.measurement.activityLevel,
    goalType: required.goal.type,
    conditionTypes: conditions.map((condition) => condition.type),
  };
}

// Everything the AI generator needs; age and sex are prompt context only and never change the level.
export function toRoutineContext(
  measurement: Measurement | null,
  goal: Goal | null,
  conditions: readonly HealthCondition[],
  profile: Profile | null,
  today: string,
): RoutineContext {
  const required = requirePrerequisites(measurement, goal);
  const facts = toRoutineFacts(required.measurement, required.goal, conditions);
  return {
    facts,
    level: resolveRoutineLevel(facts),
    lowImpact: requiresLowImpact(facts.conditionTypes),
    weightKg: required.measurement.weightKg,
    heightCm: required.measurement.heightCm,
    targetWeightKg: required.goal.targetWeightKg,
    age: profile ? plausibleAge(profile.birthDate, today) : null,
    sex: profile?.sex ?? null,
    conditions: [...conditions],
  };
}

export function requiresLowImpact(conditionTypes: readonly ConditionType[]): boolean {
  return conditionTypes.some((type) => LOW_IMPACT_CONDITIONS.includes(type));
}

export function resolveRoutineLevel({ activityLevel, conditionTypes }: Pick<RoutineFacts, "activityLevel" | "conditionTypes">): RoutineLevel {
  if (requiresLowImpact(conditionTypes)) return ROUTINE_LEVEL.BEGINNER;
  return LEVEL_BY_ACTIVITY[activityLevel];
}

export function routineWeek(today: string): Pick<RoutineDraft, "startDate" | "endDate"> {
  return { startDate: today, endDate: addDays(today, ROUTINE_LENGTH_DAYS - 1) };
}

// A week starting today: the level template plus the exercise that supports the active goal.
export function buildRoutineDraft(facts: RoutineFacts, today: string): RoutineDraft {
  const level = resolveRoutineLevel(facts);
  const exercises = [...EXERCISES_BY_LEVEL[level], ...EXERCISES_BY_GOAL[facts.goalType]].sort((a, b) => a.dayNumber - b.dayNumber);
  return { level, ...routineWeek(today), generationMode: GENERATION_MODE.FALLBACK, aiModel: null, exercises };
}
