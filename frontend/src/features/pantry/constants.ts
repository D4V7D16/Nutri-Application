import type { SelectOption } from '@/shared/ui'
import type { PantryCategory, PantryCategoryOption, PantryFilter, PantryFormField, PantryUnit, PantryUnitOption } from './types'

export const PANTRY_CATEGORIES: readonly PantryCategoryOption[] = [
  { value: 'fruits', label: 'Frutas', icon: '🍎' },
  { value: 'vegetables', label: 'Verduras', icon: '🥬' },
  { value: 'proteins', label: 'Proteínas', icon: '🍗' },
  { value: 'grains', label: 'Carbohidratos', icon: '🌾' },
  { value: 'dairy', label: 'Lácteos', icon: '🥛' },
  { value: 'fats', label: 'Grasas', icon: '🥑' },
  { value: 'other', label: 'Otros', icon: '📦' },
]

export const PANTRY_FILTERS: readonly SelectOption<PantryFilter>[] = [
  { value: 'all', label: 'Todos' },
  ...PANTRY_CATEGORIES.map(({ value, label }) => ({ value, label })),
]

export const DEFAULT_PANTRY_CATEGORY: PantryCategory = 'other'

export const PANTRY_UNITS: readonly PantryUnitOption[] = [
  { value: 'g', label: 'g' },
  { value: 'kg', label: 'kg' },
  { value: 'ml', label: 'ml' },
  { value: 'l', label: 'l' },
  { value: 'unit', label: 'unidades' },
]

export const DEFAULT_PANTRY_UNIT: PantryUnit = 'unit'

export const DEFAULT_QUANTITY_VALUE = '1'

export const PANTRY_FORM_FIELDS: readonly PantryFormField[] = ['name', 'quantity', 'unit', 'category']

export const PANTRY_MESSAGES = {
  loading: 'Cargando tu despensa…',
  empty: 'Tu despensa está vacía. Añade tu primer alimento.',
  noMatches: 'No encontramos alimentos con ese filtro.',
  added: 'Alimento añadido a tu despensa',
  updated: 'Alimento actualizado en tu despensa',
  removed: 'Alimento eliminado del inventario',
  missingFields: 'Escribe el nombre y una cantidad mayor que 0',
  saving: 'Guardando…',
} as const
