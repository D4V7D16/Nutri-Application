import { formatNumber } from '@/shared/lib/format'
import { DEFAULT_PANTRY_CATEGORY, DEFAULT_PANTRY_UNIT, DEFAULT_QUANTITY_VALUE, PANTRY_CATEGORIES, PANTRY_UNITS } from '../constants'
import type {
  PantryCategory,
  PantryCategoryGroup,
  PantryCategoryOption,
  PantryFilter,
  PantryItem,
  PantryItemDraft,
  PantryItemInput,
  PantryUnit,
} from '../types'

export function getCategoryOption(category: PantryCategory): PantryCategoryOption {
  return PANTRY_CATEGORIES.find((option) => option.value === category) ?? PANTRY_CATEGORIES[PANTRY_CATEGORIES.length - 1]
}

export function getUnitLabel(unit: PantryUnit): string {
  return PANTRY_UNITS.find((option) => option.value === unit)?.label ?? unit
}

export function formatQuantity(item: Pick<PantryItem, 'quantity' | 'unit'>): string {
  return `${formatNumber(item.quantity)} ${getUnitLabel(item.unit)}`
}

export function toPantryDraft(item: PantryItem | null): PantryItemDraft {
  if (!item) {
    return { name: '', quantityValue: DEFAULT_QUANTITY_VALUE, unit: DEFAULT_PANTRY_UNIT, category: DEFAULT_PANTRY_CATEGORY }
  }
  return { name: item.name, quantityValue: String(item.quantity), unit: item.unit, category: item.category }
}

export function isPantryDraftValid(draft: PantryItemDraft): boolean {
  const amount = Number(draft.quantityValue)
  return draft.name.trim() !== '' && draft.quantityValue.trim() !== '' && Number.isFinite(amount) && amount > 0
}

export function toPantryInput(draft: PantryItemDraft): PantryItemInput {
  return { name: draft.name.trim(), quantity: Number(draft.quantityValue), unit: draft.unit, category: draft.category }
}

// Search matches name, category label and quantity, like the mockup.
export function filterPantryItems(items: readonly PantryItem[], filter: PantryFilter, search: string): PantryItem[] {
  const query = search.trim().toLowerCase()
  return items.filter((item) => {
    const matchesFilter = filter === 'all' || item.category === filter
    const haystack = `${item.name} ${getCategoryOption(item.category).label} ${formatQuantity(item)}`.toLowerCase()
    return matchesFilter && haystack.includes(query)
  })
}

// Groups items in the category order of the filters, skipping empty categories.
export function groupPantryItemsByCategory(items: readonly PantryItem[]): PantryCategoryGroup[] {
  return PANTRY_CATEGORIES.map((category) => ({
    ...category,
    items: items.filter((item) => item.category === category.value),
  })).filter((group) => group.items.length > 0)
}
