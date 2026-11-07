import { Button, ListRow, Tag } from '@/shared/ui'
import { getCategoryOption, getExpiryStatus } from '../lib/pantryItems'
import type { PantryItem } from '../types'

interface PantryItemRowProps {
  item: PantryItem
  today: string
  onDelete: (item: PantryItem) => void
  onEdit: (item: PantryItem) => void
}

export function PantryItemRow({ item, today, onDelete, onEdit }: PantryItemRowProps) {
  const expiry = getExpiryStatus(item.expiryDate, today)

  return (
    <ListRow icon={item.icon} title={item.name} subtitle={`${getCategoryOption(item.category).label} · ${item.quantity}`}>
      <Tag tone={expiry.tone}>{expiry.label}</Tag>
      <Button variant="secondary" compact aria-label={`Editar ${item.name}`} onClick={() => onEdit(item)}>
        Editar
      </Button>
      <Button variant="danger" compact aria-label={`Eliminar ${item.name}`} onClick={() => onDelete(item)}>
        ×
      </Button>
    </ListRow>
  )
}
