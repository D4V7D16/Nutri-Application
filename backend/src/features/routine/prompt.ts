import type { AiJsonRequest } from "../../shared/ai/aiClient.ts";
import { DATA_TAGS_NOTICE, GUIDANCE_ONLY_RULE, dataBlock, sanitizeUserText } from "../../shared/ai/promptData.ts";
import { calculateBmi } from "../../shared/lib/bodyMetrics.ts";
import type { ConditionType, HealthCondition, Severity } from "../conditions/types.ts";
import type { GoalType } from "../goals/types.ts";
import type { ActivityLevel } from "../measurements/types.ts";
import type { Sex } from "../profile/types.ts";
import { ROUTINE_LENGTH_DAYS } from "./routine.ts";
import type { RoutineContext, RoutineLevel } from "./types.ts";

const LEVEL_LABELS: Record<RoutineLevel, string> = {
  beginner: "principiante",
  intermediate: "intermedio",
  advanced: "avanzado",
};

const GOAL_LABELS: Record<GoalType, string> = {
  lose_weight: "bajar de peso",
  maintain: "mantener el peso",
  gain_muscle: "ganar masa muscular",
};

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "sedentario",
  light: "ligera",
  moderate: "moderada",
  active: "activa",
  very_active: "muy activa",
};

const CONDITION_LABELS: Record<ConditionType, string> = {
  allergy: "alergia",
  intolerance: "intolerancia",
  disease: "enfermedad",
  dietary_restriction: "restricción alimentaria",
  physical_limitation: "limitación física",
  pregnancy_lactation: "embarazo o lactancia",
};

const SEVERITY_LABELS: Record<Severity, string> = {
  mild: "leve",
  moderate: "moderada",
  severe: "severa",
};

const SEX_LABELS: Record<Sex, string> = { female: "femenino", male: "masculino" };

const SYSTEM_PROMPT = [
  "Eres el asistente de orientación en actividad física de una aplicación colombiana de hábitos saludables.",
  "Generas rutinas de ejercicio semanales para hacer en casa, sin equipos o con equipo básico (bandas elásticas, mancuernas livianas, colchoneta).",
  "",
  "Reglas obligatorias:",
  "1. Respeta el nivel indicado; nunca subas la intensidad por encima de ese nivel.",
  "2. Si el usuario tiene una limitación física o está en embarazo o lactancia, propón solo ejercicios de bajo impacto: sin saltos, carreras, trote, burpees, HIIT ni sprints, y evita cargar la zona afectada que describa.",
  "3. Si el usuario registra enfermedades, mantén una intensidad conservadora y moderada.",
  `4. ${GUIDANCE_ONLY_RULE}`,
  `5. La rutina cubre ${ROUTINE_LENGTH_DAYS} días numerados del 1 al ${ROUTINE_LENGTH_DAYS}. Un día de descanso tiene la lista de ejercicios vacía. Incluye al menos dos días con ejercicios.`,
  "6. Cada ejercicio tiene series y repeticiones (sets y reps), o una duración en segundos (durationSeconds); los campos que no apliquen van en null. Un ejercicio isométrico puede tener series y duración.",
  "7. Usa rangos prudentes: de 1 a 6 series, de 1 a 30 repeticiones y de 10 a 3600 segundos por ejercicio, con un máximo de 6 ejercicios por día.",
  "8. Escribe el nombre de cada ejercicio en español, corto y claro (máximo 100 caracteres).",
  "",
  DATA_TAGS_NOTICE,
].join("\n");

const EXERCISE_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    sets: { anyOf: [{ type: "integer" }, { type: "null" }] },
    reps: { anyOf: [{ type: "integer" }, { type: "null" }] },
    durationSeconds: { anyOf: [{ type: "integer" }, { type: "null" }] },
  },
  required: ["name", "sets", "reps", "durationSeconds"],
  additionalProperties: false,
};

export const ROUTINE_OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          dayNumber: { type: "integer" },
          exercises: { type: "array", items: EXERCISE_SCHEMA },
        },
        required: ["dayNumber", "exercises"],
        additionalProperties: false,
      },
    },
  },
  required: ["days"],
  additionalProperties: false,
};

function describeCondition(condition: HealthCondition): string {
  const parts = [
    `tipo: ${CONDITION_LABELS[condition.type]}`,
    `descripción: ${sanitizeUserText(condition.description)}`,
    condition.severity && `severidad: ${SEVERITY_LABELS[condition.severity]}`,
    condition.notes.trim() && `notas: ${sanitizeUserText(condition.notes)}`,
  ];
  return `- ${parts.filter(Boolean).join(" | ")}`;
}

// Age and sex appear only when the profile has them; they are context, the level above still rules.
function describeUser(context: RoutineContext): string[] {
  return [
    `- nivel de la rutina: ${LEVEL_LABELS[context.level]}`,
    `- objetivo activo: ${GOAL_LABELS[context.facts.goalType]}`,
    `- nivel de actividad física: ${ACTIVITY_LABELS[context.facts.activityLevel]}`,
    `- peso: ${context.weightKg} kg, estatura: ${context.heightCm} cm, IMC: ${calculateBmi(context.weightKg, context.heightCm)}`,
    ...(context.targetWeightKg === null ? [] : [`- peso objetivo: ${context.targetWeightKg} kg`]),
    ...(context.age === null ? [] : [`- edad: ${context.age} años`]),
    ...(context.sex === null ? [] : [`- sexo: ${SEX_LABELS[context.sex]}`]),
    `- requiere bajo impacto: ${context.lowImpact ? "sí" : "no"}`,
  ];
}

export function buildRoutineRequest(context: RoutineContext): AiJsonRequest {
  const user = [
    `Genera la rutina de ejercicio de ${ROUTINE_LENGTH_DAYS} días para este usuario.`,
    dataBlock("usuario", describeUser(context)),
    dataBlock("condiciones_de_salud", context.conditions.map(describeCondition)),
  ].join("\n\n");
  return { system: SYSTEM_PROMPT, user, schema: ROUTINE_OUTPUT_SCHEMA };
}
