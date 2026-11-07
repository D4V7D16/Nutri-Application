import { addDays } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { DAILY_MEAL_SEQUENCE, FALLBACK_MEAL_DESCRIPTIONS, MEAL_OPTIONS, MEAL_PLAN_LENGTH_DAYS } from '../constants'
import { allowedMealOptions, filterAllowedFoods, getBlockedKeywords } from '../lib/foodRestrictions'
import { calorieFactor, chooseMealDescription } from '../lib/mealGeneration'
import type { GenerateMealPlan, MealPlan, MealPlanInput, MealPlanItem, MealType } from '../types'

interface DayContext {
  dayIndex: number
  blockedKeywords: readonly string[]
  pantryNames: readonly string[]
  kcalFactor: number
}

function buildMealItem(mealType: MealType, mealIndex: number, context: DayContext): MealPlanItem {
  const mealOptions = MEAL_OPTIONS[mealType]
  return {
    id: createId(),
    dayNumber: context.dayIndex + 1,
    mealType,
    description: chooseMealDescription({
      options: allowedMealOptions(mealOptions.options, FALLBACK_MEAL_DESCRIPTIONS, context.blockedKeywords),
      pantryNames: context.pantryNames,
      rotation: context.dayIndex + mealIndex,
    }),
    estimatedKcal: Math.round(mealOptions.kcal * context.kcalFactor),
    icon: mealOptions.icon,
  }
}

function buildItems(input: MealPlanInput): MealPlanItem[] {
  const blockedKeywords = getBlockedKeywords(input.healthConditions)
  const pantryNames = filterAllowedFoods(input.pantryItems ?? [], blockedKeywords)
  const kcalFactor = calorieFactor(input.goalType, input.latestMeasurement?.activityLevel)
  return Array.from({ length: MEAL_PLAN_LENGTH_DAYS }, (_, dayIndex) =>
    DAILY_MEAL_SEQUENCE.map((mealType, mealIndex) =>
      buildMealItem(mealType, mealIndex, { dayIndex, blockedKeywords, pantryNames, kcalFactor }),
    ),
  ).flat()
}

// Simulated generator: rotates fixed options, excludes foods tied to restricting conditions and suggests pantry foods.
export const generateMockMealPlan: GenerateMealPlan = async (input): Promise<MealPlan> => ({
  id: createId(),
  userId: input.userId,
  startDate: input.startDate,
  endDate: addDays(input.startDate, MEAL_PLAN_LENGTH_DAYS - 1),
  createdAt: new Date().toISOString(),
  generationMode: 'simulated',
  items: buildItems(input),
})
