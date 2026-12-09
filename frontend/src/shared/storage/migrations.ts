import { createRepository, listKeysWithPrefix, removeKeys } from './localStorageRepository'
import { LEGACY_STORAGE_ENTITIES, STORAGE_ENTITIES, userScopedKeyPrefix, type StorageEntity } from './storageKeys'

interface Migration {
  version: number
  dropUserScopedEntities: readonly StorageEntity[]
}

const LEGACY_SCHEMA_VERSION = 1

const MIGRATIONS: readonly Migration[] = [
  { version: 2, dropUserScopedEntities: [LEGACY_STORAGE_ENTITIES.diagnoses, LEGACY_STORAGE_ENTITIES.measurements] },
  { version: 3, dropUserScopedEntities: [STORAGE_ENTITIES.routines] },
  {
    version: 4,
    dropUserScopedEntities: [LEGACY_STORAGE_ENTITIES.healthSetup, LEGACY_STORAGE_ENTITIES.warnings, STORAGE_ENTITIES.routines],
  },
  {
    version: 5,
    dropUserScopedEntities: [
      LEGACY_STORAGE_ENTITIES.pantryItems,
      LEGACY_STORAGE_ENTITIES.mealPlans,
      LEGACY_STORAGE_ENTITIES.mealPlanHistory,
      LEGACY_STORAGE_ENTITIES.healthConditions,
      LEGACY_STORAGE_ENTITIES.goals,
      LEGACY_STORAGE_ENTITIES.measurements,
      STORAGE_ENTITIES.dailyLogs,
    ],
  },
]

export const CURRENT_SCHEMA_VERSION = Math.max(LEGACY_SCHEMA_VERSION, ...MIGRATIONS.map((migration) => migration.version))

const schemaVersionRepository = createRepository<number>(STORAGE_ENTITIES.schemaVersion, () => LEGACY_SCHEMA_VERSION)

function applyMigration(migration: Migration): void {
  migration.dropUserScopedEntities.forEach((entity) => removeKeys(listKeysWithPrefix(userScopedKeyPrefix(entity))))
}

// Drops per-user data that is incompatible or now served by the backend; users and the session are never touched.
export function runStorageMigrations(): void {
  const storedVersion = schemaVersionRepository.read()
  if (storedVersion >= CURRENT_SCHEMA_VERSION) return
  MIGRATIONS.filter((migration) => migration.version > storedVersion).forEach(applyMigration)
  schemaVersionRepository.write(CURRENT_SCHEMA_VERSION)
}
