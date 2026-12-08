import { daysBetween } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { EXPIRY_WARNING_DAYS, PANTRY_CATEGORIES } from '../constants'
import type { ExpiryStatus, PantryCategory, PantryFilter, PantryItem, PantryItemDraft } from '../types'

export function getCategoryOption(category: PantryCategory) {
  return PANTRY_CATEGORIES.find((option) => option.value === category) ?? PANTRY_CATEGORIES[PANTRY_CATEGORIES.length - 1]
}

export function isPantryDraftValid(draft: PantryItemDraft): boolean {
  return draft.name.trim() !== '' && draft.quantity.trim() !== ''
}


export function createPantryItem(draft: PantryItemDraft): PantryItem {
  const category = draft.category ?? 'other'

  return {
    id: createId(),
    name: draft.name.trim(),
    quantity: draft.quantity.trim(),
    unit: draft.unit,
    category,
    icon: getCategoryOption(category).icon,
    expiryDate: draft.expiryDate || null,
    updatedAt: new Date().toISOString(),
  }
}

// Search matches name, category label and quantity, like the mockup.
export function filterPantryItems(items: readonly PantryItem[], filter: PantryFilter, search: string): PantryItem[] {
  const query = search.toLowerCase()
  return items.filter((item) => {
    const matchesFilter = filter === 'all' || item.category === filter
    const haystack = `${item.name} ${getCategoryOption(item.category).label} ${item.quantity} ${item.unit}`.toLowerCase()
    return matchesFilter && haystack.includes(query)
  })
}

function describeDaysLeft(daysLeft: number): string {
  if (daysLeft < 0) return 'Vencido'
  if (daysLeft === 0) return 'Vence hoy'
  if (daysLeft === 1) return 'Vence mañana'
  return `Vence en ${daysLeft} días`
}

export function getExpiryStatus(expiryDate: string | null, today: string): ExpiryStatus {
  if (!expiryDate) return { label: 'Disponible', tone: 'neutral' }
  const daysLeft = daysBetween(today, expiryDate)
  const tone = daysLeft <= 1 ? 'danger' : daysLeft <= EXPIRY_WARNING_DAYS ? 'warn' : 'neutral'
  return { label: describeDaysLeft(daysLeft), tone }
}
