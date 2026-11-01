import { createId } from '@/shared/lib/id'
import type { Warning, WarningDraft } from '../types'

export function isUnread(warning: Warning): boolean {
  return warning.readAt === null
}

// Skips drafts whose rule already has an unread warning, so repeated saves do not pile up duplicates.
export function appendNewWarnings(existing: readonly Warning[], drafts: readonly WarningDraft[], now: string): Warning[] {
  const unreadCodes = new Set(existing.filter(isUnread).map((warning) => warning.ruleCode))
  const fresh = drafts.filter((draft) => {
    if (unreadCodes.has(draft.ruleCode)) return false
    unreadCodes.add(draft.ruleCode)
    return true
  })
  return [...existing, ...fresh.map((draft) => ({ ...draft, id: createId(), readAt: null, createdAt: now }))]
}

export function markRead(warnings: readonly Warning[], warningId: string | null, now: string): Warning[] {
  return warnings.map((warning) =>
    isUnread(warning) && (warningId === null || warning.id === warningId) ? { ...warning, readAt: now } : warning,
  )
}

export function sortNewestFirst(warnings: readonly Warning[]): Warning[] {
  return [...warnings].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
