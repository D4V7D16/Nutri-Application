import { addDays, inclusiveDayCount, toLocalDate } from '@/shared/lib/date'
import { formatLongDate } from '@/shared/lib/format'
import { DEFAULT_MEAL_PLAN_LENGTH_DAYS } from '../constants'
import { sortByMealOrder } from './dailyPlan'
import type { MealPlan, PlanDay } from '../types'

// One entry per calendar day of the plan, with its real date and meals in serving order.
export function groupPlanByDay(plan: MealPlan): PlanDay[] {
  const length = inclusiveDayCount(plan.startDate, plan.endDate, DEFAULT_MEAL_PLAN_LENGTH_DAYS)
  return Array.from({ length }, (_, index) => ({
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
