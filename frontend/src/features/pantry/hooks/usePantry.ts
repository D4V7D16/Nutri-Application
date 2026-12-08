import { useStoredState } from '@/shared/storage'
import { createPantryItem } from '../lib/pantryItems'
import { pantryRepository } from '../services/pantryService'
import type { PantryItem, PantryItemDraft } from '../types'

export function usePantry(userId: string) {
  const [items, setItems] = useStoredState(pantryRepository(userId))

  const addItem = (draft: PantryItemDraft) => setItems((current) => [createPantryItem(draft), ...current])

  const removeItem = (itemId: string) => setItems((current) => current.filter((item) => item.id !== itemId))
  const updateItem = (updatedItem: PantryItem) => setItems((current) => current.map((item) => item.id === updatedItem.id ? updatedItem : item ))

  return { items, addItem, removeItem, updateItem }
}
