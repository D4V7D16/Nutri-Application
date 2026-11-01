import type { TagTone } from '@/shared/ui'

export type PantryCategory = 'produce' | 'proteins' | 'grains' | 'dairy' | 'other'

export type PantryFilter = PantryCategory | 'all'

export interface PantryItem {
  id: string
  name: string
  quantity: string
  category: PantryCategory
  icon: string
  expiryDate: string | null
  updatedAt: string
}

export interface PantryItemDraft {
  name: string
  quantity: string
  category: PantryCategory
  expiryDate: string
}

export interface PantryCategoryOption {
  value: PantryCategory
  label: string
  icon: string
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
