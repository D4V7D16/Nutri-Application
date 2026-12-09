export const STORAGE_NAMESPACE = 'nutrivida'

export const STORAGE_ENTITIES = {
  schemaVersion: 'schema_version',
  dailyLogs: 'daily_logs',
  mealCompletions: 'meal_completions',
  alertPreferences: 'alert_preferences',
  routines: 'routines',
} as const

export const LEGACY_STORAGE_ENTITIES = {
  users: 'users',
  session: 'session',
  diagnoses: 'diagnoses',
  healthConditions: 'health_conditions',
  healthSetup: 'health_setup',
  measurements: 'measurements',
  goals: 'goals',
  warnings: 'warnings',
  pantryItems: 'pantry_items',
  mealPlans: 'meal_plans',
  mealPlanHistory: 'meal_plan_history',
} as const

export type StorageEntity =
  | (typeof STORAGE_ENTITIES)[keyof typeof STORAGE_ENTITIES]
  | (typeof LEGACY_STORAGE_ENTITIES)[keyof typeof LEGACY_STORAGE_ENTITIES]

export function storageKey(entity: StorageEntity): string {
  return `${STORAGE_NAMESPACE}:${entity}`
}

export function userScopedStorageKey(entity: StorageEntity, userId: string): string {
  return `${storageKey(entity)}:${userId}`
}

export function userScopedKeyPrefix(entity: StorageEntity): string {
  return `${storageKey(entity)}:`
}
