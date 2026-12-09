import { AppError, badRequest, ERROR_CODE, type ErrorDetail } from "../../shared/http/errors.ts";
import { addDays } from "../../shared/lib/dates.ts";
import { CONDITION_TYPE, type HealthCondition } from "../conditions/types.ts";
import type { Goal } from "../goals/types.ts";
import type { Measurement } from "../measurements/types.ts";
import type { PantryItem } from "../pantry/types.ts";
import { ageOn, dailyKcalTarget } from "./nutrition.ts";
import { restrictedFoodsFor } from "./restrictions.ts";
import { MEAL_TYPE, type MealPlanContext, type MealPlanDraft, type MealPlanItemDraft, type MealType, type PersonalData } from "./types.ts";

export const MEAL_PLAN_LENGTH_DAYS = 7;

export const MEAL_ORDER: readonly MealType[] = [MEAL_TYPE.BREAKFAST, MEAL_TYPE.LUNCH, MEAL_TYPE.SNACK, MEAL_TYPE.DINNER];

const MAX_AGE_YEARS = 120;

const MISSING_PREREQUISITES: Record<"measurement" | "goal", ErrorDetail> = {
  measurement: { field: "measurement", message: "Registra al menos una medición." },
  goal: { field: "goal", message: "Define un objetivo activo." },
};

const INVALID_BIRTH_DATE: ErrorDetail = { field: "birthDate", message: "Ingresa una fecha de nacimiento válida." };

export interface MealPlanFacts {
  measurement: Measurement | null;
  goal: Goal | null;
  conditions: readonly HealthCondition[];
  pantry: readonly PantryItem[];
  personal: PersonalData;
}

// HU-11: every missing prerequisite is reported, not just the first, with the same details as the routine.
function requirePrerequisites(measurement: Measurement | null, goal: Goal | null): { measurement: Measurement; goal: Goal } {
  if (!measurement || !goal) {
    const details = [!measurement && MISSING_PREREQUISITES.measurement, !goal && MISSING_PREREQUISITES.goal].filter((detail) => detail !== false);
    throw new AppError(409, ERROR_CODE.PREREQUISITES_MISSING, details.map((detail) => detail.message).join(" "), details);
  }
  return { measurement, goal };
}

function resolveAge(birthDate: string | null, today: string): number | null {
  if (birthDate === null) return null;
  const age = ageOn(birthDate, today);
  if (birthDate >= today || age > MAX_AGE_YEARS) throw badRequest(ERROR_CODE.VALIDATION_ERROR, INVALID_BIRTH_DATE.message, [INVALID_BIRTH_DATE]);
  return age;
}

// Everything both generators need, read once before the AI call.
export function toMealPlanContext({ measurement, goal, conditions, pantry, personal }: MealPlanFacts, today: string): MealPlanContext {
  const required = requirePrerequisites(measurement, goal);
  const energy = {
    weightKg: required.measurement.weightKg,
    heightCm: required.measurement.heightCm,
    activityLevel: required.measurement.activityLevel,
    goalType: required.goal.type,
    age: resolveAge(personal.birthDate, today),
    sex: personal.sex,
    pregnantOrLactating: conditions.some((condition) => condition.type === CONDITION_TYPE.PREGNANCY_LACTATION),
  };
  return {
    energy,
    targetWeightKg: required.goal.targetWeightKg,
    dailyKcalTarget: dailyKcalTarget(energy),
    conditions: [...conditions],
    pantry: [...pantry],
    restrictedFoods: restrictedFoodsFor(conditions),
  };
}

export function mealPlanWeek(today: string): Pick<MealPlanDraft, "startDate" | "endDate"> {
  return { startDate: today, endDate: addDays(today, MEAL_PLAN_LENGTH_DAYS - 1) };
}

// Stable, so several snacks of the same day keep the order in which they were planned.
export function sortByDayAndMeal(items: readonly MealPlanItemDraft[]): MealPlanItemDraft[] {
  return items.toSorted((a, b) => a.dayNumber - b.dayNumber || MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType));
}
