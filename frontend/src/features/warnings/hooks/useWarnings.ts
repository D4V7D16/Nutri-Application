import { useRepositoryValue } from '@/shared/storage'
import { isUnread, sortNewestFirst } from '../lib/warningList'
import { markWarningsAsRead, warningsRepository } from '../services/warningsService'

export function useWarnings(userId: string) {
  const warnings = sortNewestFirst(useRepositoryValue(warningsRepository(userId)))

  return {
    warnings,
    unreadCount: warnings.filter(isUnread).length,
    professionalSupportWarning: warnings.find((warning) => isUnread(warning) && warning.suggestsProfessional) ?? null,
    markAsRead: (warningId: string) => markWarningsAsRead(userId, warningId),
    markAllAsRead: () => markWarningsAsRead(userId, null),
  }
}
