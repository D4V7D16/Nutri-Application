import { useStoredState } from '@/shared/storage'
import { createEmptyDailyLog } from '../constants'
import { toggleMealInLog } from '../lib/dailyPlan'
import { dailyLogsRepository } from '../services/mealPlanService'
import type { DailyLog } from '../types'

// Meal and activity completion for one calendar day, persisted per user.
export function useDailyLog(userId: string, isoDate: string) {
  const [logs, setLogs] = useStoredState(dailyLogsRepository(userId))
  const log = logs[isoDate] ?? createEmptyDailyLog()

  const updateLog = (update: (current: DailyLog) => DailyLog) => {
    setLogs((current) => ({ ...current, [isoDate]: update(current[isoDate] ?? createEmptyDailyLog()) }))
  }

  return {
    log,
    toggleMeal: (mealItemId: string) => updateLog((current) => toggleMealInLog(current, mealItemId)),
    toggleActivity: () => updateLog((current) => ({ ...current, activityDone: !current.activityDone })),
  }
}
