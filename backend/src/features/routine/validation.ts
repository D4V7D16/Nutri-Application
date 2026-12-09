import { z } from "zod";
import type { Validation } from "../../shared/ai/validatedGeneration.ts";
import { mentionsKeyword } from "../../shared/ai/textMatching.ts";
import { ROUTINE_LENGTH_DAYS } from "./routine.ts";
import type { ExerciseTemplate } from "./types.ts";

const LIMITS = {
  sets: { min: 1, max: 10 },
  reps: { min: 1, max: 60 },
  durationSeconds: { min: 5, max: 3600 },
  name: { min: 2, max: 100 },
  exercisesPerDay: 8,
  trainingDays: 2,
} as const;

const HIGH_IMPACT_KEYWORDS = ["salto", "saltar", "saltando", "brinco", "burpee", "hiit", "sprint", "carrera", "trote", "trotar", "pliometria", "pliometrico", "jumping", "comba"];

const nullableInt = z.number().int().nullable();

const routineOutputSchema = z.object({
  days: z.array(
    z.object({
      dayNumber: z.number().int(),
      exercises: z.array(z.object({ name: z.string(), sets: nullableInt, reps: nullableInt, durationSeconds: nullableInt })),
    }),
  ),
});

type DayOutput = z.infer<typeof routineOutputSchema>["days"][number];

function inRange(value: number | null, range: { min: number; max: number }): boolean {
  return value === null || (value >= range.min && value <= range.max);
}

function exerciseErrors(exercise: ExerciseTemplate, lowImpact: boolean): string[] {
  const label = `Día ${exercise.dayNumber}, "${exercise.name}"`;
  const hasRepetitions = exercise.sets !== null && exercise.reps !== null;
  return [
    (exercise.name.length < LIMITS.name.min || exercise.name.length > LIMITS.name.max) &&
      `Día ${exercise.dayNumber}: el nombre del ejercicio debe tener entre ${LIMITS.name.min} y ${LIMITS.name.max} caracteres.`,
    !hasRepetitions && exercise.durationSeconds === null && `${label}: debe tener series y repeticiones, o una duración.`,
    !inRange(exercise.sets, LIMITS.sets) && `${label}: las series deben estar entre ${LIMITS.sets.min} y ${LIMITS.sets.max}.`,
    !inRange(exercise.reps, LIMITS.reps) && `${label}: las repeticiones deben estar entre ${LIMITS.reps.min} y ${LIMITS.reps.max}.`,
    !inRange(exercise.durationSeconds, LIMITS.durationSeconds) &&
      `${label}: la duración debe estar entre ${LIMITS.durationSeconds.min} y ${LIMITS.durationSeconds.max} segundos.`,
    lowImpact && HIGH_IMPACT_KEYWORDS.some((keyword) => mentionsKeyword(exercise.name, keyword)) &&
      `${label}: es de alto impacto y el usuario requiere ejercicios de bajo impacto.`,
  ].filter((error) => error !== false);
}

function weekErrors(days: readonly DayOutput[]): string[] {
  const dayNumbers = days.map((day) => day.dayNumber).toSorted((a, b) => a - b);
  const expected = Array.from({ length: ROUTINE_LENGTH_DAYS }, (_, index) => index + 1);
  const trainingDays = days.filter((day) => day.exercises.length > 0).length;
  return [
    dayNumbers.join(",") !== expected.join(",") && `La rutina debe tener exactamente los días del 1 al ${ROUTINE_LENGTH_DAYS}, una vez cada uno.`,
    trainingDays < LIMITS.trainingDays && `La rutina debe tener al menos ${LIMITS.trainingDays} días con ejercicios.`,
    ...days
      .filter((day) => day.exercises.length > LIMITS.exercisesPerDay)
      .map((day) => `Día ${day.dayNumber}: tiene más de ${LIMITS.exercisesPerDay} ejercicios.`),
  ].filter((error) => error !== false);
}

function toExercises(days: readonly DayOutput[]): ExerciseTemplate[] {
  return days
    .flatMap((day) => day.exercises.map((exercise) => ({ ...exercise, dayNumber: day.dayNumber, name: exercise.name.trim() })))
    .sort((a, b) => a.dayNumber - b.dayNumber);
}

// Code checks what the prompt asks for, so an output that breaks a rule is never saved.
export function validateRoutineOutput(data: unknown, lowImpact: boolean): Validation<ExerciseTemplate[]> {
  const parsed = routineOutputSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: ["La respuesta no tiene la estructura JSON solicitada."] };
  const exercises = toExercises(parsed.data.days);
  const errors = [...weekErrors(parsed.data.days), ...exercises.flatMap((exercise) => exerciseErrors(exercise, lowImpact))];
  return errors.length === 0 ? { ok: true, value: exercises } : { ok: false, errors };
}
