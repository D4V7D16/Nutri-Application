import type { PantryCategoryGroup, PantryItem } from '../types'
import { PantryItemRow } from './PantryItemRow'

interface PantryCategorySectionProps {
  group: PantryCategoryGroup
  deletingId: string | null
  onEdit: (item: PantryItem) => void
  onDelete: (item: PantryItem) => void
}

export function PantryCategorySection({ group, deletingId, onEdit, onDelete }: PantryCategorySectionProps) {
  return (
    <section className="pantry-category-group">
      <h3>
        {group.icon} {group.label}
      </h3>
      {group.items.map((item) => (
        <PantryItemRow key={item.id} item={item} isDeleting={deletingId === item.id} onDelete={onDelete} onEdit={onEdit} />
      ))}
    </section>
  )
}
