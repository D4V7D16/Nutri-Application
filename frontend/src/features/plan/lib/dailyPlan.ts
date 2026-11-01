import { daysBetween } from '@/shared/lib/date'
import type { CalorieSummary, DailyLog, MealPlan, MealPlanItem, PlannedMeal } from '../types'

function planLengthInDays(plan: MealPlan): number {
  return Math.max(1, ...plan.items.map((item) => item.dayNumber))
}

// The plan repeats cyclically, so any date maps to one of its days.
export function selectItemsForDate(plan: MealPlan, isoDate: string): MealPlanItem[] {
  const length = planLengthInDays(plan)
  const offset = ((daysBetween(plan.startDate, isoDate) % length) + length) % length
  return plan.items.filter((item) => item.dayNumber === offset + 1)
}

export function toPlannedMeals(items: readonly MealPlanItem[], log: DailyLog): PlannedMeal[] {
  return items.map((item) => ({ ...item, done: log.completedMealItemIds.includes(item.id) }))
}

export function toggleMealInLog(log: DailyLog, mealItemId: string): DailyLog {
  const completed = log.completedMealItemIds.includes(mealItemId)
    ? log.completedMealItemIds.filter((id) => id !== mealItemId)
    : [...log.completedMealItemIds, mealItemId]
  return { ...log, completedMealItemIds: completed }
}

export function calculateCalorieSummary(meals: readonly PlannedMeal[], target: number): CalorieSummary {
  const doneMeals = meals.filter((meal) => meal.done)
  const consumed = doneMeals.reduce((total, meal) => total + meal.estimatedKcal, 0)
  return {
    consumed,
    target,
    remaining: Math.max(0, target - consumed),
    percent: Math.min(100, Math.round((consumed / target) * 100)),
    completedMeals: doneMeals.length,
    totalMeals: meals.length,
  }
}
