
import { useState } from 'react'
import { Button, ListRow, Tag } from '@/shared/ui'
import { getCategoryOption, getExpiryStatus } from '../lib/pantryItems'
import type { PantryItem } from '../types'

interface PantryItemRowProps {
  item: PantryItem
  today: string
  onDelete: (item: PantryItem) => void
  onEdit: (item: PantryItem, quantity: string) => void
}

export function PantryItemRow({ item, today, onDelete, onEdit }: PantryItemRowProps) {
  const expiry = getExpiryStatus(item.expiryDate, today)

  const [isEditing, setIsEditing] = useState(false)
  const [quantity, setQuantity] = useState(item.quantity)

  const saveChanges = () => {
    if (!quantity.trim()) return

    onEdit(item, quantity)
    setIsEditing(false)
  }

  return (
    <ListRow
      icon={item.icon}
      title={item.name}
      subtitle={`${getCategoryOption(item.category).label} · ${item.quantity}`}
    >
      <Tag tone={expiry.tone}>{expiry.label}</Tag>

      {isEditing ? (
        <>
          <input
            type="text"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-label={`Nueva cantidad de ${item.name}`}
          />
          <Button compact onClick={saveChanges}>
            Guardar
          </Button>
          <Button
            variant="secondary"
            compact
            onClick={() => {
              setQuantity(item.quantity)
              setIsEditing(false)
            }}
          >
            Cancelar
          </Button>
        </>
      ) : (
        <Button
          variant="secondary"
          compact
          onClick={() => setIsEditing(true)}
        >
          Editar
        </Button>
      )}

      <Button
        variant="secondary"
        compact
        aria-label={`Eliminar ${item.name}`}
        onClick={() => onDelete(item)}
      >
        ×
      </Button>
    </ListRow>
  )
}
