import type { GenerationMode } from "../../shared/ai/aiClient.ts";
import type { HealthCondition } from "../conditions/types.ts";
import type { GoalType } from "../goals/types.ts";
import type { ActivityLevel } from "../measurements/types.ts";
import type { PantryItem } from "../pantry/types.ts";

export const MEAL_TYPE = {
  BREAKFAST: "breakfast",
  LUNCH: "lunch",
  SNACK: "snack",
  DINNER: "dinner",
} as const;

export type MealType = (typeof MEAL_TYPE)[keyof typeof MEAL_TYPE];

export const SEX = {
  FEMALE: "female",
  MALE: "male",
} as const;

export type Sex = (typeof SEX)[keyof typeof SEX];

export interface PersonalData {
  birthDate: string | null;
  sex: Sex | null;
}

export interface MealPlanItemDraft {
  dayNumber: number;
  mealType: MealType;
  description: string;
  estimatedKcal: number;
}

export interface MealPlanItem extends MealPlanItemDraft {
  id: string;
}

export interface MealPlanDraft {
  startDate: string;
  endDate: string;
  generationMode: GenerationMode;
  aiModel: string | null;
  dailyKcalTarget: number;
  items: MealPlanItemDraft[];
}

export interface MealPlan extends Omit<MealPlanDraft, "items" | "aiModel"> {
  id: string;
  createdAt: string;
  items: MealPlanItem[];
}

export interface MealPlanList {
  current: MealPlan | null;
  previous: MealPlan[];
}

export interface EnergyFacts {
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  age: number | null;
  sex: Sex | null;
  pregnantOrLactating: boolean;
}

export interface MealPlanContext {
  energy: EnergyFacts;
  targetWeightKg: number | null;
  dailyKcalTarget: number;
  conditions: HealthCondition[];
  pantry: PantryItem[];
  restrictedFoods: string[];
}
