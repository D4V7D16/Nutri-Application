import type { SelectOption } from '@/shared/ui'
import type {
  DemoPantryItem,
  PantryCategory,
  PantryCategoryOption,
  PantryFilter,
  PantryUnit,
} from './types'

export const PANTRY_CATEGORIES: readonly PantryCategoryOption[] = [
  { value: 'fruits', label: 'Frutas', icon: '🍎' },
  { value: 'vegetables', label: 'Verduras', icon: '🥬' },
  { value: 'proteins', label: 'Proteínas', icon: '🍗' },
  { value: 'grains', label: 'Carbohidratos', icon: '🌾' },
  { value: 'dairy', label: 'Lácteos', icon: '🥛' },
  { value: 'fats', label: 'Grasas', icon: '🥑' },
  { value: 'other', label: 'Otros', icon: '📦' },
]

export const PANTRY_UNITS: readonly SelectOption<PantryUnit>[] = [
  { value: 'g', label: 'Gramos (g)' },
  { value: 'kg', label: 'Kilogramos (kg)' },
  { value: 'ml', label: 'Mililitros (ml)' },
  { value: 'l', label: 'Litros (l)' },
  { value: 'unit', label: 'Unidades' },
]

export const PANTRY_FILTERS: readonly SelectOption<PantryFilter>[] = [
  { value: 'all', label: 'Todos' },
  ...PANTRY_CATEGORIES.filter((category) => category.value !== 'other').map(({ value, label }) => ({ value, label })),
]

export const DEFAULT_PANTRY_CATEGORY: PantryCategory = 'fruits'

export const EXPIRY_WARNING_DAYS = 2

export const PANTRY_MESSAGES = {
  added: 'Alimento añadido a tu despensa',
  removed: 'Alimento eliminado del inventario',
  missingFields: 'Escribe el nombre y la cantidad',
} as const

export const DEMO_PANTRY_ITEMS: readonly DemoPantryItem[] = [
  { name: 'Manzanas', icon: '🍏', category: 'fruits', quantity: '4 unidades', expiresInDays: 5 },
  { name: 'Pechuga de pollo', icon: '🍗', category: 'proteins', quantity: '500 g', expiresInDays: 2 },
  { name: 'Avena en hojuelas', icon: '🌾', category: 'grains', quantity: '1 kg', expiresInDays: null },
  { name: 'Espinacas', icon: '🥬', category: 'vegetables', quantity: '1 bolsa', expiresInDays: 1 },
  { name: 'Leche descremada', icon: '🥛', category: 'dairy', quantity: '1 litro', expiresInDays: 4 },
]
