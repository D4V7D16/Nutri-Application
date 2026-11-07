import { useState } from 'react'
import { useToast } from '@/shared/ui'
import { PANTRY_MESSAGES } from '../constants'
import { filterPantryItems, groupPantryItemsByCategory, isPantryDraftValid } from '../lib/pantryItems'
import type { PantryFilter, PantryItem, PantryItemDraft } from '../types'
import { usePantry } from './usePantry'

// Screen state for the pantry: search, filter, add/edit form and toasts around persistence.
export function usePantryPage(userId: string) {
  const { items, addItem, updateItem, removeItem } = usePantry(userId)
  const showToast = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<PantryFilter>('all')
  const [isFormOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null)
  const visibleItems = filterPantryItems(items, filter, search)

  const closeForm = () => {
    setFormOpen(false)
    setEditingItem(null)
  }

  const persistDraft = (draft: PantryItemDraft) => {
    if (editingItem) {
      updateItem(editingItem.id, draft)
      showToast(PANTRY_MESSAGES.updated)
      return
    }
    addItem(draft)
    showToast(PANTRY_MESSAGES.added)
  }

  const saveItem = (draft: PantryItemDraft): void => {
    if (!isPantryDraftValid(draft)) return showToast(PANTRY_MESSAGES.missingFields)
    persistDraft(draft)
    closeForm()
    setFilter('all')
  }

  const editItem = (item: PantryItem) => {
    setEditingItem(item)
    setFormOpen(true)
  }

  const toggleForm = () => {
    setEditingItem(null)
    setFormOpen(!isFormOpen)
  }

  const deleteItem = (item: PantryItem) => {
    removeItem(item.id)
    showToast(PANTRY_MESSAGES.removed)
  }

  return {
    totalCount: items.length,
    visibleItems,
    groupedItems: groupPantryItemsByCategory(visibleItems),
    search,
    filter,
    isFormOpen,
    editingItem,
    editItem,
    setSearch,
    setFilter,
    toggleForm,
    closeForm,
    saveItem,
    deleteItem,
  }
}
