export type PantryCategory = 'fruits' | 'vegetables' | 'proteins' | 'grains' | 'dairy' | 'fats' | 'other'

export type PantryUnit = 'g' | 'kg' | 'ml' | 'l' | 'unit'

export type PantryFilter = PantryCategory | 'all'

export interface PantryItem {
  id: string
  name: string
  quantity: number
  unit: PantryUnit
  category: PantryCategory
  updatedAt: string
}

export interface PantryItemInput {
  name: string
  quantity: number
  unit: PantryUnit
  category?: PantryCategory
}

export interface PantryItemDraft {
  name: string
  quantityValue: string
  unit: PantryUnit
  category: PantryCategory
}

export type PantryFormField = 'name' | 'quantity' | 'unit' | 'category'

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
