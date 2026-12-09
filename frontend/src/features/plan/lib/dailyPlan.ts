import { daysBetween } from '@/shared/lib/date'
import { MEAL_DISPLAY_ORDER } from '../constants'
import type { CalorieSummary, MealPlan, MealPlanItem, PlannedMeal } from '../types'

export function sortByMealOrder(items: readonly MealPlanItem[]): MealPlanItem[] {
  return [...items].sort((a, b) => MEAL_DISPLAY_ORDER.indexOf(a.mealType) - MEAL_DISPLAY_ORDER.indexOf(b.mealType))
}

// Meals of the plan day that falls on the date; none before the start date or after the end date.
export function selectItemsForDate(plan: MealPlan, isoDate: string): MealPlanItem[] {
  const dayNumber = daysBetween(plan.startDate, isoDate) + 1
  return sortByMealOrder(plan.items.filter((item) => item.dayNumber === dayNumber))
}

export function toPlannedMeals(items: readonly MealPlanItem[], completedIds: readonly string[]): PlannedMeal[] {
  return items.map((item) => ({ ...item, done: completedIds.includes(item.id) }))
}

export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((candidate) => candidate !== id) : [...ids, id]
}

export function calculateCalorieSummary(meals: readonly PlannedMeal[], target: number): CalorieSummary {
  const doneMeals = meals.filter((meal) => meal.done)
  const consumed = doneMeals.reduce((total, meal) => total + meal.estimatedKcal, 0)
  return {
    consumed,
    target,
    remaining: Math.max(0, target - consumed),
    percent: target > 0 ? Math.min(100, Math.round((consumed / target) * 100)) : 0,
    completedMeals: doneMeals.length,
    totalMeals: meals.length,
  }
}
