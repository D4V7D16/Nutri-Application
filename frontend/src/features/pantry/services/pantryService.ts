import { apiRequest } from '@/shared/api'
import type { PantryItem, PantryItemInput } from '../types'

export async function fetchPantryItems(): Promise<PantryItem[]> {
  const { items } = await apiRequest<{ items: PantryItem[] }>('/pantry')
  return items
}

export async function createPantryItem(input: PantryItemInput): Promise<PantryItem> {
  const { item } = await apiRequest<{ item: PantryItem }>('/pantry', { method: 'POST', body: input })
  return item
}

export async function updatePantryItem(id: string, patch: Partial<PantryItemInput>): Promise<PantryItem> {
  const { item } = await apiRequest<{ item: PantryItem }>(`/pantry/${encodeURIComponent(id)}`, { method: 'PUT', body: patch })
  return item
}

export async function deletePantryItem(id: string): Promise<void> {
  await apiRequest<void>(`/pantry/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
