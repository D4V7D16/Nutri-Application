import type { PantryCategoryGroup, PantryItem } from '../types'
import { PantryItemRow } from './PantryItemRow'

interface PantryCategorySectionProps {
  group: PantryCategoryGroup
  today: string
  onEdit: (item: PantryItem) => void
  onDelete: (item: PantryItem) => void
}

export function PantryCategorySection({ group, today, onEdit, onDelete }: PantryCategorySectionProps) {
  return (
    <section className="pantry-category-group">
      <h3>
        {group.icon} {group.label}
      </h3>
      {group.items.map((item) => (
        <PantryItemRow key={item.id} item={item} today={today} onDelete={onDelete} onEdit={onEdit} />
      ))}
    </section>
  )
}
