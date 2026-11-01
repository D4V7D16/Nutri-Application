import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { createDefaultAlertPreferences } from '../constants'
import type { AlertPreferences } from '../types'

export const alertPreferencesRepository = createUserScopedRepository<AlertPreferences>(
  STORAGE_ENTITIES.alertPreferences,
  createDefaultAlertPreferences,
)
