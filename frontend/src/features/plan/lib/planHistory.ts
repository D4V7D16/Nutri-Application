import { APP_LOCALE } from '@/shared/config/app'
import { MEAL_DISPLAY_ORDER, MEAL_PLAN_LENGTH_DAYS } from '../constants'
import type { MealPlan, PlanDay } from '../types'

// Appends plans to the history, keeping one entry per id (the latest copy wins).
export function mergePlanHistory(history: readonly MealPlan[], ...plans: Array<MealPlan | null>): MealPlan[] {
  const merged = [...history, ...plans.filter((plan): plan is MealPlan => plan !== null)]
  return Array.from(new Map(merged.map((plan) => [plan.id, plan])).values())
}

export function sortPlansNewestFirst(plans: readonly MealPlan[]): MealPlan[] {
  return [...plans].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// Plans replaced by the current one, newest first.
export function selectPreviousPlans(history: readonly MealPlan[], currentId: string | null): MealPlan[] {
  return sortPlansNewestFirst(history.filter((plan) => plan.id !== currentId))
}

// The selected history plan, falling back to the current plan when nothing (or an unknown id) is selected.
export function findSelectedPlan(history: readonly MealPlan[], current: MealPlan | null, selectedId: string | null): MealPlan | null {
  if (!selectedId) return current
  return history.find((plan) => plan.id === selectedId) ?? current
}

export function groupPlanByDay(plan: MealPlan): PlanDay[] {
  return Array.from({ length: MEAL_PLAN_LENGTH_DAYS }, (_, index) => ({
    dayNumber: index + 1,
    meals: plan.items
      .filter((meal) => meal.dayNumber === index + 1)
      .sort((a, b) => MEAL_DISPLAY_ORDER.indexOf(a.mealType) - MEAL_DISPLAY_ORDER.indexOf(b.mealType)),
  }))
}

// Noon avoids the UTC parse shifting YYYY-MM-DD to the previous day.
export function formatPlanDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString(APP_LOCALE, { day: '2-digit', month: 'short', year: 'numeric' })
}
