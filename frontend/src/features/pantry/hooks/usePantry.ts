import { QUERY_KEYS, useApiQuery } from '@/shared/api'
import { fetchPantryItems } from '../services/pantryService'

// Pantry items of the signed-in user, cached and shared with every screen that reads them.
export function usePantry() {
  const query = useApiQuery(QUERY_KEYS.pantry, fetchPantryItems)
  return { query, items: query.data ?? [] }
}
