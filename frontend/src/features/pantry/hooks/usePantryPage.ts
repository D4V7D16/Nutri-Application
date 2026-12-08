import { useState } from 'react'
import { useToast } from '@/shared/ui'
import { PANTRY_MESSAGES } from '../constants'
import { filterPantryItems, isPantryDraftValid } from '../lib/pantryItems'
import type { PantryFilter, PantryItem, PantryItemDraft } from '../types'
import { usePantry } from './usePantry'

// Screen state for the pantry: search, filter, add-form visibility and toasts around persistence.
export function usePantryPage(userId: string) {
  const { items, addItem, removeItem, updateItem } = usePantry(userId)
  const showToast = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<PantryFilter>('all')
  const [isFormOpen, setFormOpen] = useState(false)

  const saveItem = (draft: PantryItemDraft): void => {
    if (!isPantryDraftValid(draft)) return showToast(PANTRY_MESSAGES.missingFields)
    addItem(draft)
    setFormOpen(false)
    setFilter('all')
    showToast(PANTRY_MESSAGES.added)
  }

  const deleteItem = (item: PantryItem) => {
    removeItem(item.id)
    showToast(PANTRY_MESSAGES.removed)
  }

  const editItem = (item: PantryItem, quantity: string): void => {
  if (!quantity.trim()) {
    return showToast(PANTRY_MESSAGES.missingFields)
  }

  updateItem({
    ...item,
    quantity: quantity.trim(),
    updatedAt: new Date().toISOString(),
  })
}
  return {
    totalCount: items.length,
    visibleItems: filterPantryItems(items, filter, search),
    search,
    filter,
    isFormOpen,
    setSearch,
    setFilter,
    toggleForm: () => setFormOpen((open) => !open),
    closeForm: () => setFormOpen(false),
    saveItem,
    deleteItem,
    editItem,
  }
}
