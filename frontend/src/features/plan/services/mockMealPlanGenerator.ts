
import { addDays } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { pantryRepository } from '@/features/pantry/services/pantryService'
import { MEAL_PLAN_LENGTH_DAYS } from '../constants'
import type {
  GenerateMealPlan,
  MealPlanItem,
  MealType,
} from '../types'

interface MealOption {
  mealType: MealType
  description: string
  icon: string
  calories: number
  keywords: string[]
}

const MEAL_OPTIONS: MealOption[] = [
  {
    mealType: 'breakfast',
    description: 'Avena con fruta y bebida vegetal',
    icon: '🥣',
    calories: 400,
    keywords: ['avena', 'fruta', 'vegetal'],
  },
  {
    mealType: 'breakfast',
    description: 'Huevos revueltos con arepa y fruta',
    icon: '🍳',
    calories: 400,
    keywords: ['huevo', 'maiz', 'fruta'],
  },
  {
    mealType: 'breakfast',
    description: 'Tostadas integrales con aguacate',
    icon: '🥑',
    calories: 380,
    keywords: ['trigo', 'aguacate'],
  },
  {
    mealType: 'breakfast',
    description: 'Batido de banano con avena',
    icon: '🍌',
    calories: 350,
    keywords: ['avena', 'banano'],
  },
  {
    mealType: 'lunch',
    description: 'Pollo a la plancha con arroz y ensalada',
    icon: '🍗',
    calories: 650,
    keywords: ['pollo', 'arroz', 'verduras'],
  },
  {
    mealType: 'lunch',
    description: 'Pescado al horno con papa y verduras',
    icon: '🐟',
    calories: 600,
    keywords: ['pescado', 'papa', 'verduras'],
  },
  {
    mealType: 'lunch',
    description: 'Carne magra con arroz y vegetales',
    icon: '🥩',
    calories: 650,
    keywords: ['carne', 'arroz', 'vegetales'],
  },
  {
    mealType: 'lunch',
    description: 'Lentejas con arroz y ensalada',
    icon: '🥗',
    calories: 620,
    keywords: ['lentejas', 'arroz'],
  },
  {
    mealType: 'snack',
    description: 'Fruta fresca de temporada',
    icon: '🍎',
    calories: 150,
    keywords: ['fruta', 'banano', 'manzana'],
  },
  {
    mealType: 'snack',
    description: 'Yogur natural con semillas',
    icon: '🥛',
    calories: 200,
    keywords: ['yogur', 'lactosa', 'semillas'],
  },
  {
    mealType: 'snack',
    description: 'Nueces y almendras',
    icon: '🥜',
    calories: 180,
    keywords: ['nueces', 'almendras', 'frutos secos'],
  },
  {
    mealType: 'snack',
    description: 'Arepa pequeña con aguacate',
    icon: '🥑',
    calories: 190,
    keywords: ['maiz', 'aguacate'],
  },
  {
    mealType: 'dinner',
    description: 'Ensalada fresca con pollo',
    icon: '🥗',
    calories: 400,
    keywords: ['pollo', 'verduras'],
  },
  {
    mealType: 'dinner',
    description: 'Crema de verduras con huevo',
    icon: '🍲',
    calories: 350,
    keywords: ['huevo', 'verduras'],
  },
  {
    mealType: 'dinner',
    description: 'Pescado con verduras al vapor',
    icon: '🐟',
    calories: 400,
    keywords: ['pescado', 'verduras'],
  },
  {
    mealType: 'dinner',
    description: 'Tortilla de vegetales con papa',
    icon: '🍽️',
    calories: 380,
    keywords: ['huevo', 'vegetales', 'papa'],
  },
]

interface PantryFood {
  name: string
  expiryDate: string | null
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function getAvailablePantryFoods(userId: string): PantryFood[] {
  const today = new Date().toISOString().slice(0, 10)

  return pantryRepository(userId)
    .read()
    .filter((item) => {
      if (!item.name.trim()) return false

      // No se priorizan alimentos cuya fecha de vencimiento ya pasó.
      if (item.expiryDate && item.expiryDate < today) {
        return false
      }

      return true
    })
    .map((item) => ({
      name: item.name,
      expiryDate: item.expiryDate,
    }))
    .sort((a, b) => {
      // Los alimentos con fecha próxima aparecen primero.
      if (!a.expiryDate) return 1
      if (!b.expiryDate) return -1

      return a.expiryDate.localeCompare(b.expiryDate)
    })
}

function getMatchingPantryFoods(
  meal: MealOption,
  pantryFoods: PantryFood[],
): PantryFood[] {
  return pantryFoods.filter((food) => {
    const foodName = normalizeText(food.name)

    return meal.keywords.some((keyword) => {
      const normalizedKeyword = normalizeText(keyword)

      return (
        foodName.includes(normalizedKeyword) ||
        normalizedKeyword.includes(foodName)
      )
    })
  })
}

function selectMeal(
  mealType: MealType,
  dayIndex: number,
  healthConditions: string[],
  pantryFoods: PantryFood[],
): {
  meal: MealOption
  matchingFoods: PantryFood[]
} {
  const options = MEAL_OPTIONS.filter(
    (meal) => meal.mealType === mealType,
  )

  const restrictions = normalizeText(
    healthConditions.join(' '),
  )

  const safeOptions = options.filter((meal) => {
    return !meal.keywords.some((keyword) =>
      restrictions.includes(normalizeText(keyword)),
    )
  })

  // No se ofrecen alternativas que coincidan con las
  // restricciones registradas si no quedan opciones.
  if (safeOptions.length === 0) {
    return {
      meal: {
        mealType,
        description:
          'Comida pendiente de revisión según las restricciones registradas',
        icon: '⚠️',
        calories: 0,
        keywords: [],
      },
      matchingFoods: [],
    }
  }

  const rankedOptions = safeOptions.map((meal) => {
    const matchingFoods = getMatchingPantryFoods(
      meal,
      pantryFoods,
    )

    return {
      meal,
      matchingFoods,
      score: matchingFoods.length,
    }
  })

  const bestScore = Math.max(
    ...rankedOptions.map((option) => option.score),
  )

  const bestOptions = rankedOptions.filter(
    (option) => option.score === bestScore,
  )

  // Alterna las opciones para evitar repetir siempre la misma comida.
  const selected = bestOptions[dayIndex % bestOptions.length]

  return {
    meal: selected.meal,
    matchingFoods: selected.matchingFoods,
  }
}

function buildMealItems(
  input: Parameters<GenerateMealPlan>[0],
): MealPlanItem[] {
  const mealTypes: MealType[] = [
    'breakfast',
    'lunch',
    'snack',
    'dinner',
  ]

  const pantryFoods = getAvailablePantryFoods(input.userId)

  return Array.from(
    { length: MEAL_PLAN_LENGTH_DAYS },
    (_, dayIndex) =>
      mealTypes.map((mealType) => {
        const { meal, matchingFoods } = selectMeal(
          mealType,
          dayIndex,
          input.healthConditions,
          pantryFoods,
        )

        const pantryDescription = matchingFoods.length
          ? ` · Aprovecha: ${matchingFoods
              .slice(0, 3)
              .map((food) => food.name)
              .join(', ')}`
          : ''

        return {
          id: createId(),
          dayNumber: dayIndex + 1,
          mealType,
          description: `${meal.description}${pantryDescription}`,
          estimatedKcal: meal.calories,
          icon: meal.icon,
        }
      }),
  ).flat()
}

// Generador demostrativo: crea siete días con cuatro comidas diarias.
export const generateMockMealPlan: GenerateMealPlan = async (input) => {
  const items = buildMealItems(input)

  return {
    id: createId(),
    userId: input.userId,
    startDate: input.startDate,
    endDate: addDays(
      input.startDate,
      MEAL_PLAN_LENGTH_DAYS - 1,
    ),
    createdAt: new Date().toISOString(),
    items,
  }
}
