import { useRepositoryValue } from '@/shared/storage'
import { findActiveGoal, goalHistory } from '../lib/goals'
import { goalsRepository } from '../services/goalsService'

export function useGoals(userId: string) {
  const goals = useRepositoryValue(goalsRepository(userId))
  return { goals, active: findActiveGoal(goals), history: goalHistory(goals) }
}
