import { useState } from 'react'
import { getErrorMessage, QUERY_KEYS, setQueryData, toFieldErrors, type FieldErrors } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { PANTRY_FORM_FIELDS, PANTRY_MESSAGES } from '../constants'
import { filterPantryItems, groupPantryItemsByCategory, isPantryDraftValid, toPantryInput } from '../lib/pantryItems'
import { createPantryItem, deletePantryItem, updatePantryItem } from '../services/pantryService'
import type { PantryFilter, PantryFormField, PantryItem, PantryItemDraft } from '../types'
import { usePantry } from './usePantry'

function updatePantryCache(update: (current: PantryItem[]) => PantryItem[]): void {
  setQueryData<PantryItem[]>(QUERY_KEYS.pantry, (current) => update(current ?? []))
}

// Creates or updates the item on the API and returns the toast to show.
async function persistDraft(draft: PantryItemDraft, editingItem: PantryItem | null): Promise<string> {
  const input = toPantryInput(draft)
  if (editingItem) {
    const updated = await updatePantryItem(editingItem.id, input)
    updatePantryCache((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    return PANTRY_MESSAGES.updated
  }
  const created = await createPantryItem(input)
  updatePantryCache((current) => [created, ...current])
  return PANTRY_MESSAGES.added
}

// Screen state for the pantry: search, filter, add/edit form and API mutations, one at a time.
export function usePantryPage() {
  const { query, items } = usePantry()
  const showToast = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<PantryFilter>('all')
  const [isFormOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null)
  const [isSaving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<PantryFormField>>({})
  const visibleItems = filterPantryItems(items, filter, search)

  const openForm = (item: PantryItem | null) => {
    setEditingItem(item)
    setFieldErrors({})
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingItem(null)
    setFieldErrors({})
  }

  const save = async (draft: PantryItemDraft) => {
    setSaving(true)
    setFieldErrors({})
    try {
      showToast(await persistDraft(draft, editingItem))
      closeForm()
      setFilter('all')
    } catch (error) {
      setFieldErrors(toFieldErrors(error, PANTRY_FORM_FIELDS))
      showToast(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (item: PantryItem) => {
    setDeletingId(item.id)
    try {
      await deletePantryItem(item.id)
      updatePantryCache((current) => current.filter((candidate) => candidate.id !== item.id))
      if (editingItem?.id === item.id) closeForm()
      showToast(PANTRY_MESSAGES.removed)
    } catch (error) {
      showToast(getErrorMessage(error))
    } finally {
      setDeletingId(null)
    }
  }

  return {
    query,
    totalCount: items.length,
    visibleItems,
    groupedItems: groupPantryItemsByCategory(visibleItems),
    search,
    filter,
    isFormOpen,
    editingItem,
    isSaving,
    deletingId,
    fieldErrors,
    setSearch,
    setFilter,
    toggleForm: () => (isFormOpen ? closeForm() : openForm(null)),
    editItem: (item: PantryItem) => openForm(item),
    closeForm,
    clearFieldError: (field: PantryFormField) => setFieldErrors((current) => ({ ...current, [field]: undefined })),
    saveItem: (draft: PantryItemDraft) => {
      if (isSaving) return
      if (!isPantryDraftValid(draft)) return showToast(PANTRY_MESSAGES.missingFields)
      void save(draft)
    },
    deleteItem: (item: PantryItem) => {
      if (deletingId === null) void remove(item)
    },
  }
}

export type PantryPageController = ReturnType<typeof usePantryPage>
