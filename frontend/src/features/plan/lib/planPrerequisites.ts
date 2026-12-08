import type { User } from '@/features/auth'
import { PLAN_PREREQUISITE_MESSAGES } from '../constants'
import type { PlanPrerequisiteFacts } from '../types'

export function hasCompleteProfile(user: Pick<User, 'name' | 'email'>): boolean {
  return user.name.trim() !== '' && user.email.trim() !== ''
}

// Messages for every missing prerequisite of a weekly plan, in the order the user should fix them.
export function findMissingPrerequisites(facts: PlanPrerequisiteFacts): string[] {
  const missing: Array<string | null> = [
    facts.hasProfile ? null : PLAN_PREREQUISITE_MESSAGES.profile,
    facts.hasMeasurement ? null : PLAN_PREREQUISITE_MESSAGES.measurement,
    facts.hasActiveGoal ? null : PLAN_PREREQUISITE_MESSAGES.goal,
  ]
  return missing.filter((message): message is string => message !== null)
}
