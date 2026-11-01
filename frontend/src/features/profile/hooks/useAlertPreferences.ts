import { useState } from 'react'
import { useToast } from '@/shared/ui'
import { PROFILE_MESSAGES } from '../constants'
import { alertPreferencesRepository } from '../services/alertPreferencesService'
import type { AlertPreferences } from '../types'

// Checkbox edits stay as a draft until the user presses save, as in the mockup.
export function useAlertPreferences(userId: string) {
  const showToast = useToast()
  const [draft, setDraft] = useState<AlertPreferences>(() => alertPreferencesRepository(userId).read())

  const toggle = (key: keyof AlertPreferences, enabled: boolean) => {
    setDraft((current) => ({ ...current, [key]: enabled }))
  }

  const save = () => {
    alertPreferencesRepository(userId).write(draft)
    showToast(PROFILE_MESSAGES.alertsSaved)
  }

  return { preferences: draft, toggle, save }
}
