import { GENERATION_MODE } from "../../shared/ai/aiClient.ts";
import { mentionsKeyword } from "../../shared/ai/textMatching.ts";
import type { PantryItem } from "../pantry/types.ts";
import { MEAL_ORDER, MEAL_PLAN_LENGTH_DAYS, mealPlanWeek } from "./mealPlan.ts";
import { findRestrictedMentions } from "./restrictions.ts";
import { MEAL_TYPE, type MealPlanContext, type MealPlanDraft, type MealPlanItemDraft, type MealType } from "./types.ts";

interface MealOption {
  mealType: MealType;
  description: string;
  keywords: readonly string[];
}

interface RankedOption {
  option: MealOption;
  pantryMatches: string[];
}

const MAX_PANTRY_MENTIONS = 3;
const KCAL_ROUNDING = 10;

const KCAL_SHARE: Record<MealType, number> = {
  [MEAL_TYPE.BREAKFAST]: 0.25,
  [MEAL_TYPE.LUNCH]: 0.35,
  [MEAL_TYPE.SNACK]: 0.15,
  [MEAL_TYPE.DINNER]: 0.25,
};

const PENDING_REVIEW_DESCRIPTION = "Comida pendiente de revisión según las restricciones registradas";

function option(mealType: MealType, description: string, keywords: readonly string[]): MealOption {
  return { mealType, description, keywords };
}

// Ported from the frontend demo generator; the last option of each meal avoids the most common allergens.
const MEAL_OPTIONS: readonly MealOption[] = [
  option(MEAL_TYPE.BREAKFAST, "Avena con fruta y bebida vegetal", ["avena", "fruta"]),
  option(MEAL_TYPE.BREAKFAST, "Huevos revueltos con arepa y fruta", ["huevo", "arepa", "maiz", "fruta"]),
  option(MEAL_TYPE.BREAKFAST, "Tostadas integrales con aguacate", ["trigo", "pan", "aguacate"]),
  option(MEAL_TYPE.BREAKFAST, "Batido de banano con avena", ["avena", "banano"]),
  option(MEAL_TYPE.BREAKFAST, "Arepa de maíz con aguacate y fruta", ["arepa", "maiz", "aguacate", "fruta"]),
  option(MEAL_TYPE.LUNCH, "Pollo a la plancha con arroz y ensalada", ["pollo", "arroz", "verduras"]),
  option(MEAL_TYPE.LUNCH, "Pescado al horno con papa y verduras", ["pescado", "papa", "verduras"]),
  option(MEAL_TYPE.LUNCH, "Carne magra con arroz y vegetales", ["carne", "res", "arroz", "vegetales"]),
  option(MEAL_TYPE.LUNCH, "Lentejas con arroz y ensalada", ["lentejas", "arroz"]),
  option(MEAL_TYPE.LUNCH, "Frijoles con arroz, plátano maduro y ensalada", ["frijol", "arroz", "platano", "verduras"]),
  option(MEAL_TYPE.SNACK, "Fruta fresca de temporada", ["fruta", "banano", "manzana"]),
  option(MEAL_TYPE.SNACK, "Yogur natural con semillas", ["yogur", "lactosa", "semillas"]),
  option(MEAL_TYPE.SNACK, "Nueces y almendras", ["nueces", "almendras", "frutos secos"]),
  option(MEAL_TYPE.SNACK, "Arepa pequeña con aguacate", ["arepa", "maiz", "aguacate"]),
  option(MEAL_TYPE.DINNER, "Ensalada fresca con pollo", ["pollo", "verduras"]),
  option(MEAL_TYPE.DINNER, "Crema de verduras con huevo", ["huevo", "verduras"]),
  option(MEAL_TYPE.DINNER, "Pescado con verduras al vapor", ["pescado", "verduras"]),
  option(MEAL_TYPE.DINNER, "Tortilla de vegetales con papa", ["huevo", "vegetales", "papa"]),
  option(MEAL_TYPE.DINNER, "Arroz con verduras salteadas y aguacate", ["arroz", "verduras", "aguacate"]),
];

function isSafe(meal: MealOption, restrictedFoods: readonly string[]): boolean {
  return findRestrictedMentions([meal.description, ...meal.keywords].join(" "), restrictedFoods).length === 0;
}

function safePantryNames(pantry: readonly PantryItem[], restrictedFoods: readonly string[]): string[] {
  return pantry.map((item) => item.name.trim()).filter((name) => name && findRestrictedMentions(name, restrictedFoods).length === 0);
}

function rank(meal: MealOption, pantryNames: readonly string[]): RankedOption {
  return { option: meal, pantryMatches: pantryNames.filter((name) => meal.keywords.some((keyword) => mentionsKeyword(name, keyword))) };
}

// Among the safe options with the most pantry matches, it rotates by day so the same meal is not repeated every day.
function selectMeal(mealType: MealType, dayIndex: number, pantryNames: readonly string[], restrictedFoods: readonly string[]): RankedOption | null {
  const ranked = MEAL_OPTIONS.filter((meal) => meal.mealType === mealType && isSafe(meal, restrictedFoods)).map((meal) => rank(meal, pantryNames));
  const bestScore = Math.max(...ranked.map((candidate) => candidate.pantryMatches.length));
  const best = ranked.filter((candidate) => candidate.pantryMatches.length === bestScore);
  return best[dayIndex % best.length] ?? null;
}

function describe(selected: RankedOption): string {
  const pantry = selected.pantryMatches.slice(0, MAX_PANTRY_MENTIONS);
  return pantry.length > 0 ? `${selected.option.description} · Aprovecha: ${pantry.join(", ")}` : selected.option.description;
}

function mealKcal(mealType: MealType, dailyKcalTarget: number): number {
  return Math.round((dailyKcalTarget * KCAL_SHARE[mealType]) / KCAL_ROUNDING) * KCAL_ROUNDING;
}

function buildItem(context: MealPlanContext, pantryNames: readonly string[], dayIndex: number, mealType: MealType): MealPlanItemDraft {
  const selected = selectMeal(mealType, dayIndex, pantryNames, context.restrictedFoods);
  return {
    dayNumber: dayIndex + 1,
    mealType,
    description: selected ? describe(selected) : PENDING_REVIEW_DESCRIPTION,
    estimatedKcal: selected ? mealKcal(mealType, context.dailyKcalTarget) : 0,
  };
}

// Seven days of four meals from a fixed menu: never a restricted food, pantry foods first, portions sized to the target.
export function buildFallbackMealPlan(context: MealPlanContext, today: string): MealPlanDraft {
  const pantryNames = safePantryNames(context.pantry, context.restrictedFoods);
  const items = Array.from({ length: MEAL_PLAN_LENGTH_DAYS }, (_, dayIndex) =>
    MEAL_ORDER.map((mealType) => buildItem(context, pantryNames, dayIndex, mealType)),
  ).flat();
  return {
    ...mealPlanWeek(today),
    generationMode: GENERATION_MODE.FALLBACK,
    aiModel: null,
    dailyKcalTarget: context.dailyKcalTarget,
    items,
  };
}
