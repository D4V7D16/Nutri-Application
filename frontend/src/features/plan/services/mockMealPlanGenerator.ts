import { addDays, todayIsoDate } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { MEAL_DISPLAY_ORDER, MEAL_PLAN_LENGTH_DAYS, PENDING_REVIEW_MEAL } from '../constants'
import { getBlockedKeywords, isFoodAllowed, normalizeText } from '../lib/foodRestrictions'
import { calorieFactor } from '../lib/mealGeneration'
import type { GenerateMealPlan, MealOption, MealPlan, MealPlanInput, MealPlanItem, MealType, PantryFood } from '../types'

const MEAL_OPTIONS: readonly MealOption[] = [
  { mealType: 'breakfast', description: 'Avena con fruta y bebida vegetal', icon: '🥣', calories: 400, keywords: ['avena', 'fruta', 'vegetal'] },
  { mealType: 'breakfast', description: 'Huevos revueltos con arepa y fruta', icon: '🍳', calories: 400, keywords: ['huevo', 'maiz', 'fruta'] },
  { mealType: 'breakfast', description: 'Tostadas integrales con aguacate', icon: '🥑', calories: 380, keywords: ['trigo', 'aguacate'] },
  { mealType: 'breakfast', description: 'Batido de banano con avena', icon: '🍌', calories: 350, keywords: ['avena', 'banano'] },
  { mealType: 'lunch', description: 'Pollo a la plancha con arroz y ensalada', icon: '🍗', calories: 650, keywords: ['pollo', 'arroz', 'verduras'] },
  { mealType: 'lunch', description: 'Pescado al horno con papa y verduras', icon: '🐟', calories: 600, keywords: ['pescado', 'papa', 'verduras'] },
  { mealType: 'lunch', description: 'Carne magra con arroz y vegetales', icon: '🥩', calories: 650, keywords: ['carne', 'arroz', 'vegetales'] },
  { mealType: 'lunch', description: 'Lentejas con arroz y ensalada', icon: '🥗', calories: 620, keywords: ['lentejas', 'arroz'] },
  { mealType: 'snack', description: 'Fruta fresca de temporada', icon: '🍎', calories: 150, keywords: ['fruta', 'banano', 'manzana'] },
  { mealType: 'snack', description: 'Yogur natural con semillas', icon: '🥛', calories: 200, keywords: ['yogur', 'lactosa', 'semillas'] },
  { mealType: 'snack', description: 'Nueces y almendras', icon: '🥜', calories: 180, keywords: ['nueces', 'almendras', 'frutos secos'] },
  { mealType: 'snack', description: 'Arepa pequeña con aguacate', icon: '🥑', calories: 190, keywords: ['maiz', 'aguacate'] },
  { mealType: 'dinner', description: 'Ensalada fresca con pollo', icon: '🥗', calories: 400, keywords: ['pollo', 'verduras'] },
  { mealType: 'dinner', description: 'Crema de verduras con huevo', icon: '🍲', calories: 350, keywords: ['huevo', 'verduras'] },
  { mealType: 'dinner', description: 'Pescado con verduras al vapor', icon: '🐟', calories: 400, keywords: ['pescado', 'verduras'] },
  { mealType: 'dinner', description: 'Tortilla de vegetales con papa', icon: '🍽️', calories: 380, keywords: ['huevo', 'vegetales', 'papa'] },
]

const MAX_PANTRY_SUGGESTIONS = 3

interface MealChoice {
  meal: MealOption
  matchingFoods: PantryFood[]
}

// Unexpired pantry foods, the ones that expire soonest first.
function prioritizePantryFoods(foods: readonly PantryFood[], today: string): PantryFood[] {
  return foods
    .filter((food) => food.name.trim() !== '' && !(food.expiryDate && food.expiryDate < today))
    .sort((a, b) => (a.expiryDate ?? '9999-12-31').localeCompare(b.expiryDate ?? '9999-12-31'))
}

function matchPantryFoods(meal: MealOption, pantryFoods: readonly PantryFood[]): PantryFood[] {
  return pantryFoods.filter((food) => {
    const foodName = normalizeText(food.name)
    return meal.keywords.some((keyword) => {
      const normalizedKeyword = normalizeText(keyword)
      return foodName.includes(normalizedKeyword) || normalizedKeyword.includes(foodName)
    })
  })
}

function isMealAllowed(meal: MealOption, blockedKeywords: readonly string[]): boolean {
  return [meal.description, ...meal.keywords].every((text) => isFoodAllowed(text, blockedKeywords))
}

// Among allowed options, prefers the ones using more pantry foods and rotates them by day.
function selectMeal(mealType: MealType, dayIndex: number, blockedKeywords: readonly string[], pantryFoods: readonly PantryFood[]): MealChoice {
  const ranked = MEAL_OPTIONS.filter((meal) => meal.mealType === mealType && isMealAllowed(meal, blockedKeywords)).map((meal) => ({
    meal,
    matchingFoods: matchPantryFoods(meal, pantryFoods),
  }))
  if (ranked.length === 0) return { meal: { ...PENDING_REVIEW_MEAL, mealType }, matchingFoods: [] }
  const bestScore = Math.max(...ranked.map((choice) => choice.matchingFoods.length))
  const best = ranked.filter((choice) => choice.matchingFoods.length === bestScore)
  return best[dayIndex % best.length]
}

function describeMeal({ meal, matchingFoods }: MealChoice): string {
  if (matchingFoods.length === 0) return meal.description
  const names = matchingFoods.slice(0, MAX_PANTRY_SUGGESTIONS).map((food) => food.name)
  return `${meal.description} · Aprovecha: ${names.join(', ')}`
}

function buildItems(input: MealPlanInput): MealPlanItem[] {
  const blockedKeywords = getBlockedKeywords(input.healthConditions)
  const pantryFoods = prioritizePantryFoods(input.pantryFoods ?? [], todayIsoDate()).filter((food) =>
    isFoodAllowed(food.name, blockedKeywords),
  )
  const kcalFactor = calorieFactor(input.goalType, input.latestMeasurement?.activityLevel)
  return Array.from({ length: MEAL_PLAN_LENGTH_DAYS }, (_, dayIndex) =>
    MEAL_DISPLAY_ORDER.map((mealType) => {
      const choice = selectMeal(mealType, dayIndex, blockedKeywords, pantryFoods)
      return {
        id: createId(),
        dayNumber: dayIndex + 1,
        mealType,
        description: describeMeal(choice),
        estimatedKcal: Math.round(choice.meal.calories * kcalFactor),
        icon: choice.meal.icon,
      }
    }),
  ).flat()
}

// Simulated generator: seven days of four meals, skipping restricted foods and favouring pantry foods about to expire.
export const generateMockMealPlan: GenerateMealPlan = async (input): Promise<MealPlan> => ({
  id: createId(),
  userId: input.userId,
  startDate: input.startDate,
  endDate: addDays(input.startDate, MEAL_PLAN_LENGTH_DAYS - 1),
  createdAt: new Date().toISOString(),
  generationMode: 'simulated',
  items: buildItems(input),
})
