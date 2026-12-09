import { ApiError, type ApiErrorDetail } from '@/shared/api'
import { addDays, daysBetween } from '@/shared/lib/date'
import { formatLongDate, formatShortDate } from '@/shared/lib/format'
import { DEFAULT_MEAL_PLAN_LENGTH_DAYS, PREREQUISITES_MISSING_CODE } from '../constants'
import { sortByMealOrder } from './dailyPlan'
import type { MealPlan, PlanDay } from '../types'

// Noon avoids the UTC parse shifting YYYY-MM-DD to the previous day.
function toLocalDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00`)
}

function planLengthInDays(plan: MealPlan): number {
  const length = daysBetween(plan.startDate, plan.endDate) + 1
  return Number.isFinite(length) && length > 0 ? length : DEFAULT_MEAL_PLAN_LENGTH_DAYS
}

// One entry per calendar day of the plan, with its real date and meals in serving order.
export function groupPlanByDay(plan: MealPlan): PlanDay[] {
  return Array.from({ length: planLengthInDays(plan) }, (_, index) => ({
    dayNumber: index + 1,
    date: addDays(plan.startDate, index),
    meals: sortByMealOrder(plan.items.filter((meal) => meal.dayNumber === index + 1)),
  }))
}

// "Lunes, 8 de diciembre": the locale writes weekdays in lowercase.
export function formatDayLabel(isoDate: string): string {
  const label = formatLongDate(toLocalDate(isoDate))
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function formatDateRange(startDate: string, endDate: string): string {
  return `Del ${formatShortDate(toLocalDate(startDate))} al ${formatShortDate(toLocalDate(endDate))}`
}

export function getMissingPrerequisites(error: unknown): ApiErrorDetail[] {
  return error instanceof ApiError && error.code === PREREQUISITES_MISSING_CODE ? error.details : []
}
