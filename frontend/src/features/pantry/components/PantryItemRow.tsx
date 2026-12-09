import { Button, ListRow } from '@/shared/ui'
import { formatQuantity, getCategoryOption } from '../lib/pantryItems'
import type { PantryItem } from '../types'

interface PantryItemRowProps {
  item: PantryItem
  isDeleting: boolean
  onDelete: (item: PantryItem) => void
  onEdit: (item: PantryItem) => void
}

export function PantryItemRow({ item, isDeleting, onDelete, onEdit }: PantryItemRowProps) {
  const category = getCategoryOption(item.category)

  return (
    <ListRow icon={category.icon} title={item.name} subtitle={`${category.label} · ${formatQuantity(item)}`}>
      <Button variant="secondary" compact aria-label={`Editar ${item.name}`} onClick={() => onEdit(item)}>
        Editar
      </Button>
      <Button variant="danger" compact disabled={isDeleting} aria-label={`Eliminar ${item.name}`} onClick={() => onDelete(item)}>
        ×
      </Button>
    </ListRow>
  )
}
