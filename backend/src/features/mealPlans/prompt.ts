import type { AiJsonRequest } from "../../shared/ai/aiClient.ts";
import { DATA_TAGS_NOTICE, GUIDANCE_ONLY_RULE, dataBlock, sanitizeUserText } from "../../shared/ai/promptData.ts";
import { calculateBmi } from "../../shared/lib/bodyMetrics.ts";
import type { ConditionType, HealthCondition, Severity } from "../conditions/types.ts";
import type { GoalType } from "../goals/types.ts";
import type { ActivityLevel } from "../measurements/types.ts";
import type { PantryItem, PantryUnit } from "../pantry/types.ts";
import { MEAL_PLAN_LENGTH_DAYS } from "./mealPlan.ts";
import type { Sex } from "../profile/types.ts";
import { MEAL_TYPE, type MealPlanContext } from "./types.ts";

export const KCAL_PROMPT_TOLERANCE_PERCENT = 10;

const MAX_PANTRY_ITEMS_IN_PROMPT = 100;
const MAX_PANTRY_NAME_LENGTH = 100;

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

const UNIT_LABELS: Record<PantryUnit, string> = { g: "g", kg: "kg", ml: "ml", l: "l", unit: "unidades" };

const SYSTEM_PROMPT = [
  "Eres el asistente de orientación nutricional de una aplicación colombiana de hábitos saludables.",
  "Generas planes de alimentación semanales con alimentos y preparaciones sencillas, comunes y fáciles de conseguir en Colombia.",
  "",
  "Reglas obligatorias:",
  "1. Nunca incluyas alimentos, ingredientes, derivados ni preparaciones relacionados con las alergias, intolerancias o restricciones alimentarias registradas, " +
    "ni ninguno de la lista de alimentos prohibidos. Tampoco los nombres para decir que se omiten ni como parte de un sustituto " +
    "(por ejemplo, con intolerancia a la lactosa no escribas «leche deslactosada» ni «queso sin lactosa»; escribe «bebida de avena»).",
  "2. Si el usuario registra enfermedades, haz elecciones conservadoras según las pautas generales conocidas " +
    "(por ejemplo, menos azúcares añadidos con diabetes o menos sal con hipertensión), sin dietas extremas.",
  "3. Si hay embarazo o lactancia, evita pescados con alto contenido de mercurio, carnes, huevos o pescados crudos o poco cocidos, productos sin pasteurizar y alcohol.",
  "4. Prioriza los alimentos de la despensa del usuario; puedes completar con otros alimentos comunes en Colombia.",
  `5. ${GUIDANCE_ONLY_RULE}`,
  `6. El plan cubre ${MEAL_PLAN_LENGTH_DAYS} días numerados del 1 al ${MEAL_PLAN_LENGTH_DAYS}. Cada día tiene exactamente un desayuno (${MEAL_TYPE.BREAKFAST}), ` +
    `un almuerzo (${MEAL_TYPE.LUNCH}), una cena (${MEAL_TYPE.DINNER}) y uno o dos refrigerios (${MEAL_TYPE.SNACK}).`,
  "7. Cada comida tiene una descripción en español, corta y concreta (máximo 200 caracteres), con los alimentos principales y una porción aproximada, " +
    "y sus calorías estimadas (estimatedKcal) como número entero.",
  `8. La suma de calorías de cada día debe quedar a menos de ${KCAL_PROMPT_TOLERANCE_PERCENT} % de la meta calórica diaria indicada.`,
  "9. Varía las comidas a lo largo de la semana.",
  "",
  DATA_TAGS_NOTICE,
].join("\n");

const MEAL_SCHEMA = {
  type: "object",
  properties: {
    mealType: { type: "string", enum: Object.values(MEAL_TYPE) },
    description: { type: "string" },
    estimatedKcal: { type: "integer" },
  },
  required: ["mealType", "description", "estimatedKcal"],
  additionalProperties: false,
};

export const MEAL_PLAN_OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          dayNumber: { type: "integer" },
          meals: { type: "array", items: MEAL_SCHEMA },
        },
        required: ["dayNumber", "meals"],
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

function describePantryItem(item: PantryItem): string {
  return `- ${sanitizeUserText(item.name, MAX_PANTRY_NAME_LENGTH)}: ${item.quantity} ${UNIT_LABELS[item.unit]}`;
}

function describeUser({ energy, targetWeightKg, dailyKcalTarget }: MealPlanContext): string[] {
  return [
    `- meta calórica diaria: ${dailyKcalTarget} kcal`,
    `- objetivo activo: ${GOAL_LABELS[energy.goalType]}`,
    ...(targetWeightKg === null ? [] : [`- peso objetivo: ${targetWeightKg} kg`]),
    `- peso: ${energy.weightKg} kg, estatura: ${energy.heightCm} cm, IMC: ${calculateBmi(energy.weightKg, energy.heightCm)}`,
    `- nivel de actividad física: ${ACTIVITY_LABELS[energy.activityLevel]}`,
    `- edad: ${energy.age === null ? "no registrada" : `${energy.age} años`}`,
    `- sexo: ${energy.sex === null ? "no registrado" : SEX_LABELS[energy.sex]}`,
  ];
}

export function buildMealPlanRequest(context: MealPlanContext): AiJsonRequest {
  const user = [
    `Genera el plan de alimentación de ${MEAL_PLAN_LENGTH_DAYS} días para este usuario, con una meta de ${context.dailyKcalTarget} kcal por día.`,
    dataBlock("usuario", describeUser(context)),
    dataBlock("condiciones_de_salud", context.conditions.map(describeCondition)),
    dataBlock("alimentos_prohibidos", context.restrictedFoods.map((food) => `- ${food}`)),
    dataBlock("despensa", context.pantry.slice(0, MAX_PANTRY_ITEMS_IN_PROMPT).map(describePantryItem)),
  ].join("\n\n");
  return { system: SYSTEM_PROMPT, user, schema: MEAL_PLAN_OUTPUT_SCHEMA };
}
