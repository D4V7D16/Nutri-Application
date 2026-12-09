import { useState } from 'react'
import { getErrorMessage, QUERY_KEYS, useApiQuery } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { isUnread } from '../lib/warningList'
import { fetchWarnings, markAllWarningsAsRead, markWarningAsRead } from '../services/warningsService'

// Warnings of the signed-in user; read actions show the backend error as a toast and allow one at a time.
export function useWarnings() {
  const query = useApiQuery(QUERY_KEYS.warnings, fetchWarnings)
  const showToast = useToast()
  const [isSaving, setSaving] = useState(false)
  const warnings = query.data?.warnings ?? []

  const runAction = async (action: () => Promise<void>) => {
    if (isSaving) return
    setSaving(true)
    try {
      await action()
    } catch (error) {
      showToast(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return {
    query,
    warnings,
    unreadCount: query.data?.unreadCount ?? 0,
    isSaving,
    professionalSupportWarning: warnings.find((warning) => isUnread(warning) && warning.suggestsProfessional) ?? null,
    markAsRead: (warningId: string) => void runAction(() => markWarningAsRead(warningId)),
    markAllAsRead: () => void runAction(markAllWarningsAsRead),
  }
}
