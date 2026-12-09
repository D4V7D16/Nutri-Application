import { daysBetween } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import {
  DEFAULT_PANTRY_CATEGORY,
  DEFAULT_PANTRY_UNIT,
  DEFAULT_QUANTITY_VALUE,
  EXPIRY_WARNING_DAYS,
  PANTRY_CATEGORIES,
  PANTRY_UNITS,
} from '../constants'
import type {
  ExpiryStatus,
  LegacyPantryCategory,
  LegacyPantryUnit,
  PantryCategory,
  PantryCategoryGroup,
  PantryCategoryOption,
  PantryFilter,
  PantryItem,
  PantryItemDraft,
  PantryUnit,
  StoredPantryItem,
} from '../types'

export function getCategoryOption(category: PantryCategory): PantryCategoryOption {
  return PANTRY_CATEGORIES.find((option) => option.value === category) ?? PANTRY_CATEGORIES[PANTRY_CATEGORIES.length - 1]
}

export function getUnitLabel(unit: PantryUnit): string {
  return PANTRY_UNITS.find((option) => option.value === unit)?.label ?? unit
}

// Items saved before the unit matched the schema stored 'unidades'; it now maps to 'unit'.
export function normalizePantryUnit(unit: PantryUnit | LegacyPantryUnit | undefined): PantryUnit | undefined {
  return unit === 'unidades' ? 'unit' : unit
}

// Items saved before fruits and vegetables were split used 'produce'; they now count as vegetables.
function normalizePantryCategory(category: PantryCategory | LegacyPantryCategory): PantryCategory {
  return category === 'produce' ? 'vegetables' : category
}

export function normalizePantryItem(item: StoredPantryItem): PantryItem {
  return { ...item, unit: normalizePantryUnit(item.unit), category: normalizePantryCategory(item.category) }
}

function parseLegacyQuantityValue(quantity: string): string {
  const parsed = Number.parseFloat(quantity)
  return Number.isFinite(parsed) && parsed > 0 ? String(parsed) : DEFAULT_QUANTITY_VALUE
}

export function toPantryDraft(item: PantryItem | null): PantryItemDraft {
  if (!item) {
    return {
      name: '',
      quantityValue: DEFAULT_QUANTITY_VALUE,
      unit: DEFAULT_PANTRY_UNIT,
      category: DEFAULT_PANTRY_CATEGORY,
      expiryDate: '',
    }
  }
  return {
    name: item.name,
    quantityValue: item.quantityValue === undefined ? parseLegacyQuantityValue(item.quantity) : String(item.quantityValue),
    unit: item.unit ?? DEFAULT_PANTRY_UNIT,
    category: item.category,
    expiryDate: item.expiryDate ?? '',
  }
}

export function isPantryDraftValid(draft: PantryItemDraft): boolean {
  const amount = Number(draft.quantityValue)
  return draft.name.trim() !== '' && draft.quantityValue.trim() !== '' && Number.isFinite(amount) && amount > 0
}

// Builds the stored item; an existing id is kept so edits replace the item in place.
export function createPantryItem(draft: PantryItemDraft, id: string = createId()): PantryItem {
  const quantityValue = Number(draft.quantityValue)
  return {
    id,
    name: draft.name.trim(),
    quantity: `${quantityValue} ${getUnitLabel(draft.unit)}`,
    quantityValue,
    unit: draft.unit,
    category: draft.category,
    icon: getCategoryOption(draft.category).icon,
    expiryDate: draft.expiryDate || null,
    updatedAt: new Date().toISOString(),
  }
}

// Search matches name, category label and quantity, like the mockup.
export function filterPantryItems(items: readonly PantryItem[], filter: PantryFilter, search: string): PantryItem[] {
  const query = search.toLowerCase()
  return items.filter((item) => {
    const matchesFilter = filter === 'all' || item.category === filter
    const haystack = `${item.name} ${getCategoryOption(item.category).label} ${item.quantity}`.toLowerCase()
    return matchesFilter && haystack.includes(query)
  })
}

// Groups items in the category order of the filters, skipping empty categories.
export function groupPantryItemsByCategory(items: readonly PantryItem[]): PantryCategoryGroup[] {
  return PANTRY_CATEGORIES
    .map((category) => ({
      ...category,
      items: items.filter((item) => item.category === category.value),
    }))
    .filter((group) => group.items.length > 0)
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
