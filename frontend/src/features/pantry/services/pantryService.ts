import { addDays, todayIsoDate } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { DEMO_PANTRY_ITEMS } from '../constants'
import type { StoredPantryItem } from '../types'

export const pantryRepository = createUserScopedRepository<StoredPantryItem[]>(STORAGE_ENTITIES.pantryItems, () => [])

export function getPantryFoods(userId: string): Array<Pick<StoredPantryItem, 'name' | 'expiryDate'>> {
  return pantryRepository(userId)
    .read()
    .map(({ name, expiryDate }) => ({ name, expiryDate }))
}

// Expiry dates are relative to the seed day so the demo tags match the mockup on first login.
export function seedDemoPantry(userId: string): void {
  const today = todayIsoDate()
  const now = new Date().toISOString()
  const items = DEMO_PANTRY_ITEMS.map(({ expiresInDays, ...item }) => ({
    ...item,
    id: createId(),
    expiryDate: expiresInDays === null ? null : addDays(today, expiresInDays),
    updatedAt: now,
  }))
  pantryRepository(userId).write(items)
}
