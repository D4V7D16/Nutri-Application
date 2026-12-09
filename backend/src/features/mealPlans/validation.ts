import { z } from "zod";
import type { Validation } from "../../shared/ai/validatedGeneration.ts";
import { MEAL_PLAN_LENGTH_DAYS, sortByDayAndMeal } from "./mealPlan.ts";
import { findRestrictedMentions } from "./restrictions.ts";
import { MEAL_TYPE, type MealPlanItemDraft, type MealType } from "./types.ts";

const LIMITS = {
  description: { min: 3, max: 300 },
  itemKcal: { min: 30, max: 1500 },
  dayKcalTolerance: 0.15,
} as const;

const MEALS_PER_DAY: Record<MealType, { min: number; max: number }> = {
  [MEAL_TYPE.BREAKFAST]: { min: 1, max: 1 },
  [MEAL_TYPE.LUNCH]: { min: 1, max: 1 },
  [MEAL_TYPE.SNACK]: { min: 1, max: 2 },
  [MEAL_TYPE.DINNER]: { min: 1, max: 1 },
};

const MEAL_LABELS: Record<MealType, string> = {
  [MEAL_TYPE.BREAKFAST]: "desayuno",
  [MEAL_TYPE.LUNCH]: "almuerzo",
  [MEAL_TYPE.SNACK]: "refrigerio",
  [MEAL_TYPE.DINNER]: "cena",
};

const mealPlanOutputSchema = z.object({
  days: z.array(
    z.object({
      dayNumber: z.number().int(),
      meals: z.array(z.object({ mealType: z.enum(MEAL_TYPE), description: z.string(), estimatedKcal: z.number().int() })),
    }),
  ),
});

type DayOutput = z.infer<typeof mealPlanOutputSchema>["days"][number];

function mealCountErrors(day: DayOutput): string[] {
  return Object.values(MEAL_TYPE).flatMap((mealType) => {
    const range = MEALS_PER_DAY[mealType];
    const count = day.meals.filter((meal) => meal.mealType === mealType).length;
    if (count >= range.min && count <= range.max) return [];
    const expected = range.min === range.max ? `exactamente ${range.min}` : `entre ${range.min} y ${range.max}`;
    return [`Día ${day.dayNumber}: debe tener ${expected} ${MEAL_LABELS[mealType]}, y tiene ${count}.`];
  });
}

function dayKcalErrors(day: DayOutput, dailyKcalTarget: number): string[] {
  const total = day.meals.reduce((sum, meal) => sum + meal.estimatedKcal, 0);
  const allowed = dailyKcalTarget * LIMITS.dayKcalTolerance;
  if (Math.abs(total - dailyKcalTarget) <= allowed) return [];
  return [`Día ${day.dayNumber}: suma ${total} kcal y debe quedar entre ${Math.ceil(dailyKcalTarget - allowed)} y ${Math.floor(dailyKcalTarget + allowed)} kcal.`];
}

function weekErrors(days: readonly DayOutput[], dailyKcalTarget: number): string[] {
  const dayNumbers = days.map((day) => day.dayNumber).toSorted((a, b) => a - b);
  const expected = Array.from({ length: MEAL_PLAN_LENGTH_DAYS }, (_, index) => index + 1);
  return [
    ...(dayNumbers.join(",") === expected.join(",") ? [] : [`El plan debe tener exactamente los días del 1 al ${MEAL_PLAN_LENGTH_DAYS}, una vez cada uno.`]),
    ...days.flatMap((day) => [...mealCountErrors(day), ...dayKcalErrors(day, dailyKcalTarget)]),
  ];
}

function itemErrors(item: MealPlanItemDraft, restrictedFoods: readonly string[]): string[] {
  const label = `Día ${item.dayNumber}, ${MEAL_LABELS[item.mealType]}`;
  const restricted = findRestrictedMentions(item.description, restrictedFoods);
  return [
    (item.description.length < LIMITS.description.min || item.description.length > LIMITS.description.max) &&
      `${label}: la descripción debe tener entre ${LIMITS.description.min} y ${LIMITS.description.max} caracteres.`,
    (item.estimatedKcal < LIMITS.itemKcal.min || item.estimatedKcal > LIMITS.itemKcal.max) &&
      `${label}: las calorías estimadas deben estar entre ${LIMITS.itemKcal.min} y ${LIMITS.itemKcal.max}.`,
    restricted.length > 0 && `${label}: menciona alimentos prohibidos para este usuario (${restricted.join(", ")}).`,
  ].filter((error) => error !== false);
}

function toItems(days: readonly DayOutput[]): MealPlanItemDraft[] {
  const items = days.flatMap((day) => day.meals.map((meal) => ({ ...meal, dayNumber: day.dayNumber, description: meal.description.trim() })));
  return sortByDayAndMeal(items);
}

// Code checks what the prompt asks for, so a plan with a restricted food or an off-target day is never saved.
export function validateMealPlanOutput(data: unknown, dailyKcalTarget: number, restrictedFoods: readonly string[]): Validation<MealPlanItemDraft[]> {
  const parsed = mealPlanOutputSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: ["La respuesta no tiene la estructura JSON solicitada."] };
  const items = toItems(parsed.data.days);
  const errors = [...weekErrors(parsed.data.days, dailyKcalTarget), ...items.flatMap((item) => itemErrors(item, restrictedFoods))];
  return errors.length === 0 ? { ok: true, value: items } : { ok: false, errors };
}
