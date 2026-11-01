import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { CONDITION_RULES, evaluateRules, GOAL_RULES, MEASUREMENT_RULES } from '../lib/rules'
import { appendNewWarnings, markRead } from '../lib/warningList'
import type { ConditionRuleInput, GoalRuleInput, MeasurementRuleInput, Warning, WarningDraft } from '../types'

export const warningsRepository = createUserScopedRepository<Warning[]>(STORAGE_ENTITIES.warnings, () => [])

function recordWarnings(userId: string, drafts: readonly WarningDraft[]): void {
  if (drafts.length === 0) return
  const repository = warningsRepository(userId)
  repository.write(appendNewWarnings(repository.read(), drafts, new Date().toISOString()))
}

export function evaluateMeasurementWarnings(userId: string, input: MeasurementRuleInput): void {
  recordWarnings(userId, evaluateRules(MEASUREMENT_RULES, input))
}

export function evaluateGoalWarnings(userId: string, input: GoalRuleInput): void {
  recordWarnings(userId, evaluateRules(GOAL_RULES, input))
}

export function evaluateConditionWarnings(userId: string, input: ConditionRuleInput): void {
  recordWarnings(userId, evaluateRules(CONDITION_RULES, input))
}

// Marks one warning as read, or every unread warning when no id is given.
export function markWarningsAsRead(userId: string, warningId: string | null): void {
  const repository = warningsRepository(userId)
  repository.write(markRead(repository.read(), warningId, new Date().toISOString()))
}
