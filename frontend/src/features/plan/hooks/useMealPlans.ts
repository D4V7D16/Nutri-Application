import { QUERY_KEYS, useApiQuery } from '@/shared/api'
import { fetchMealPlans } from '../services/mealPlanService'

// Current plan and read-only previous plans from the API, shared by the dashboard and the weekly plan page.
export function useMealPlans() {
  const query = useApiQuery(QUERY_KEYS.mealPlans, fetchMealPlans)
  return { query, current: query.data?.current ?? null, previous: query.data?.previous ?? [] }
}
