import { todayIsoDate } from '@/shared/lib/date'
import { useToast } from '@/shared/ui'
import { DEFAULT_DAILY_KCAL_TARGET, PLAN_MESSAGES } from '../constants'
import { calculateCalorieSummary, selectItemsForDate, toPlannedMeals } from '../lib/dailyPlan'
import type { PlannedMeal } from '../types'
import { useDailyActivity, useMealCompletions } from './useDailyLog'
import { useMealPlans } from './useMealPlans'

// Today's meals of the current API plan, calorie summary and activity, with the toasts the mockup shows on each toggle.
export function useDailyPlan(userId: string) {
  const today = todayIsoDate()
  const { query, current } = useMealPlans()
  const { completedIds, toggleMeal } = useMealCompletions(userId, current?.id ?? null)
  const { activityDone, toggleActivity } = useDailyActivity(userId, today)
  const showToast = useToast()

  const meals = current ? toPlannedMeals(selectItemsForDate(current, today), completedIds) : []

  const toggleMealDone = (meal: PlannedMeal) => {
    toggleMeal(meal.id)
    showToast(meal.done ? PLAN_MESSAGES.mealPending : PLAN_MESSAGES.mealDone)
  }

  const toggleActivityDone = () => {
    toggleActivity()
    showToast(activityDone ? PLAN_MESSAGES.activityPending : PLAN_MESSAGES.activityDone)
  }

  return {
    query,
    plan: current,
    meals,
    summary: calculateCalorieSummary(meals, current?.dailyKcalTarget ?? DEFAULT_DAILY_KCAL_TARGET),
    activityDone,
    toggleMealDone,
    toggleActivityDone,
  }
}

export type DailyPlanController = ReturnType<typeof useDailyPlan>
