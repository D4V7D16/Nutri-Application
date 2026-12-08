import { todayIsoDate } from '@/shared/lib/date'
import { useToast } from '@/shared/ui'
import { DAILY_KCAL_TARGET, PLAN_MESSAGES } from '../constants'
import { calculateCalorieSummary, selectItemsForDate, toPlannedMeals } from '../lib/dailyPlan'
import type { PlannedMeal } from '../types'
import { useDailyLog } from './useDailyLog'
import { useMealPlan } from './useMealPlan'

// Today's meals, calorie summary and activity, with the toasts the mockup shows on each toggle.
export function useDailyPlan(userId: string) {
  const today = todayIsoDate()
  const {plan,status,history,isGenerating,generateNewPlan,} = useMealPlan(userId)
  const { log, toggleMeal, toggleActivity } = useDailyLog(userId, today)
  const showToast = useToast()

  const meals = plan ? toPlannedMeals(selectItemsForDate(plan, today), log) : []

  const toggleMealDone = (meal: PlannedMeal) => {
    toggleMeal(meal.id)
    showToast(meal.done ? PLAN_MESSAGES.mealPending : PLAN_MESSAGES.mealDone)
  }

  const toggleActivityDone = () => {
    toggleActivity()
    showToast(log.activityDone ? PLAN_MESSAGES.activityPending : PLAN_MESSAGES.activityDone)
  }

    return {
    status,
    meals,
    summary: calculateCalorieSummary(meals, DAILY_KCAL_TARGET),
    activityDone: log.activityDone,
    toggleMealDone,
    toggleActivityDone,
    history,
    isGenerating,
    generateNewPlan,
  } 
}
