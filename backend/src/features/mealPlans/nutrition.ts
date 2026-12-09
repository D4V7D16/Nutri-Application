import { GOAL_TYPE, type GoalType } from "../goals/types.ts";
import { ACTIVITY_LEVEL, type ActivityLevel } from "../measurements/types.ts";
import { SEX, type Sex } from "../profile/types.ts";
import type { EnergyFacts } from "./types.ts";

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  [ACTIVITY_LEVEL.SEDENTARY]: 1.2,
  [ACTIVITY_LEVEL.LIGHT]: 1.375,
  [ACTIVITY_LEVEL.MODERATE]: 1.55,
  [ACTIVITY_LEVEL.ACTIVE]: 1.725,
  [ACTIVITY_LEVEL.VERY_ACTIVE]: 1.9,
};

const SEX_OFFSET_KCAL: Record<Sex, number> = { [SEX.MALE]: 5, [SEX.FEMALE]: -161 };

// Without the profile, the estimate uses the midpoint of both sex offsets and a 30-year-old reference adult.
const NEUTRAL_ESTIMATE = { sexOffsetKcal: -78, ageYears: 30 } as const;

const GOAL_ADJUSTMENT_KCAL: Record<GoalType, number> = {
  [GOAL_TYPE.LOSE_WEIGHT]: -500,
  [GOAL_TYPE.MAINTAIN]: 0,
  [GOAL_TYPE.GAIN_MUSCLE]: 300,
};

// The higher floor applies when sex is unknown, so a deficit never goes below either reference.
const SAFE_FLOOR_KCAL: Record<Sex, number> = { [SEX.FEMALE]: 1200, [SEX.MALE]: 1500 };
const UNKNOWN_SEX_FLOOR_KCAL = 1500;
const ROUNDING_KCAL = 10;

// Mifflin-St Jeor resting energy, in kcal per day.
export function restingEnergy({ weightKg, heightCm, age, sex }: Pick<EnergyFacts, "weightKg" | "heightCm" | "age" | "sex">): number {
  const sexOffset = sex ? SEX_OFFSET_KCAL[sex] : NEUTRAL_ESTIMATE.sexOffsetKcal;
  return 10 * weightKg + 6.25 * heightCm - 5 * (age ?? NEUTRAL_ESTIMATE.ageYears) + sexOffset;
}

// Pregnancy or lactation never gets a deficit; any target stays at or above the safe floor.
export function dailyKcalTarget(facts: EnergyFacts): number {
  const maintenance = restingEnergy(facts) * ACTIVITY_FACTOR[facts.activityLevel];
  const adjustment = GOAL_ADJUSTMENT_KCAL[facts.goalType];
  const adjusted = maintenance + (facts.pregnantOrLactating ? Math.max(0, adjustment) : adjustment);
  const floor = facts.sex ? SAFE_FLOOR_KCAL[facts.sex] : UNKNOWN_SEX_FLOOR_KCAL;
  return Math.round(Math.max(adjusted, floor) / ROUNDING_KCAL) * ROUNDING_KCAL;
}

const MAX_AGE_YEARS = 120;

// Whole years between a YYYY-MM-DD birth date and today; birthdays not reached this year do not count.
export function ageOn(birthDate: string, today: string): number {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

// The age of a saved birth date, or null when it is impossible, so a bad row falls back to the neutral estimate.
export function plausibleAge(birthDate: string, today: string): number | null {
  const age = ageOn(birthDate, today);
  return birthDate < today && age <= MAX_AGE_YEARS ? age : null;
}
