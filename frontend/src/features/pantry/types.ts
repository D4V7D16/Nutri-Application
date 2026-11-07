import type { TagTone } from '@/shared/ui'

export type PantryCategory = 'produce' | 'proteins' | 'grains' | 'dairy' | 'other'

export type PantryUnit = 'g' | 'kg' | 'ml' | 'l' | 'unit'

export type LegacyPantryUnit = 'unidades'

export type PantryFilter = PantryCategory | 'all'

export interface PantryItem {
  id: string
  name: string
  quantity: string
  quantityValue?: number
  unit?: PantryUnit
  category: PantryCategory
  icon: string
  expiryDate: string | null
  updatedAt: string
}

export interface StoredPantryItem extends Omit<PantryItem, 'unit'> {
  unit?: PantryUnit | LegacyPantryUnit
}

export interface PantryItemDraft {
  name: string
  quantityValue: string
  unit: PantryUnit
  category: PantryCategory
  expiryDate: string
}

export interface PantryCategoryOption {
  value: PantryCategory
  label: string
  icon: string
}

export interface PantryUnitOption {
  value: PantryUnit
  label: string
}

export interface PantryCategoryGroup extends PantryCategoryOption {
  items: PantryItem[]
}

export interface ExpiryStatus {
  label: string
  tone: TagTone
}

export interface DemoPantryItem {
  name: string
  icon: string
  category: PantryCategory
  quantity: string
  expiresInDays: number | null
}
