import { useStoredState } from '@/shared/storage'
import { createPantryItem, normalizePantryItem } from '../lib/pantryItems'
import { pantryRepository } from '../services/pantryService'
import type { PantryItemDraft } from '../types'

export function usePantry(userId: string) {
  const [storedItems, setItems] = useStoredState(pantryRepository(userId))
  const items = storedItems.map(normalizePantryItem)

  const addItem = (draft: PantryItemDraft) => {
    setItems((current) => [createPantryItem(draft), ...current])
  }

  const updateItem = (itemId: string, draft: PantryItemDraft) => {
    setItems((current) => current.map((item) => (item.id === itemId ? createPantryItem(draft, item.id) : item)))
  }

  const removeItem = (itemId: string) => {
    setItems((current) => current.filter((item) => item.id !== itemId))
  }

  return { items, addItem, updateItem, removeItem }
}
