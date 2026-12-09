import { useStoredState } from '@/shared/storage'
import { createEmptyDailyLog } from '../constants'
import { toggleId } from '../lib/dailyPlan'
import { dailyLogsRepository, mealCompletionsRepository } from '../services/mealPlanService'

const NO_COMPLETIONS: readonly string[] = []

// Completed meals of one plan, kept in this browser and keyed by plan id.
export function useMealCompletions(userId: string, planId: string | null) {
  const [completions, setCompletions] = useStoredState(mealCompletionsRepository(userId))
  const completedIds = planId ? (completions[planId] ?? NO_COMPLETIONS) : NO_COMPLETIONS

  const toggleMeal = (mealItemId: string) => {
    if (!planId) return
    setCompletions((current) => ({ ...current, [planId]: toggleId(current[planId] ?? [], mealItemId) }))
  }

  return { completedIds, toggleMeal }
}

// Daily movement completion for one calendar day, kept in this browser.
export function useDailyActivity(userId: string, isoDate: string) {
  const [logs, setLogs] = useStoredState(dailyLogsRepository(userId))
  const log = logs[isoDate] ?? createEmptyDailyLog()

  const toggleActivity = () => {
    setLogs((current) => {
      const previous = current[isoDate] ?? createEmptyDailyLog()
      return { ...current, [isoDate]: { ...previous, activityDone: !previous.activityDone } }
    })
  }

  return { activityDone: log.activityDone, toggleActivity }
}
