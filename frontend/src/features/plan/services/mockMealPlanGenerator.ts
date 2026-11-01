import { addDays } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { MEAL_PLAN_LENGTH_DAYS, MOCK_MEAL_TEMPLATES } from '../constants'
import type { GenerateMealPlan, MealPlanItem } from '../types'

function buildMockItems(): MealPlanItem[] {
  return Array.from({ length: MEAL_PLAN_LENGTH_DAYS }, (_, dayIndex) =>
    MOCK_MEAL_TEMPLATES.map((template) => ({ ...template, id: createId(), dayNumber: dayIndex + 1 })),
  ).flat()
}

// Simulated generator: same four meals every day, ignoring goals and health conditions for now.
export const generateMockMealPlan: GenerateMealPlan = async (input) => ({
  id: createId(),
  userId: input.userId,
  startDate: input.startDate,
  endDate: addDays(input.startDate, MEAL_PLAN_LENGTH_DAYS - 1),
  createdAt: new Date().toISOString(),
  items: buildMockItems(),
})
