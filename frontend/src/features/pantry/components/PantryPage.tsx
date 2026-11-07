import { useRequiredUser } from '@/features/auth'
import { todayIsoDate } from '@/shared/lib/date'
import { Button, Card, CardHeader, EmptyState, PageHeader, Pill } from '@/shared/ui'
import { usePantryPage } from '../hooks/usePantryPage'
import { AddFoodForm } from './AddFoodForm'
import { PantryCategorySection } from './PantryCategorySection'
import { PantryFilters } from './PantryFilters'

const NEW_ITEM_FORM_KEY = 'new'

export function PantryPage() {
  const user = useRequiredUser()
  const pantry = usePantryPage(user.id)
  const today = todayIsoDate()

  return (
    <section>
      <PageHeader
        eyebrow="Gestión de alimentos · HU-09 y HU-10"
        title="Mi despensa"
        subtitle="Organiza tus alimentos y consulta lo que tienes disponible."
        aside={<Pill>{pantry.totalCount} alimentos</Pill>}
      />
      <Card>
        <input
          className="search"
          placeholder="⌕  Buscar alimento en despensa…"
          aria-label="Buscar alimento"
          value={pantry.search}
          onChange={(event) => pantry.setSearch(event.target.value)}
        />
        <CardHeader title="Inventario disponible" aside={<Button onClick={pantry.toggleForm}>＋ Añadir alimento</Button>} />
        <PantryFilters active={pantry.filter} onChange={pantry.setFilter} />
        {pantry.isFormOpen && (
          <AddFoodForm
            key={pantry.editingItem?.id ?? NEW_ITEM_FORM_KEY}
            item={pantry.editingItem}
            onSave={pantry.saveItem}
            onCancel={pantry.closeForm}
          />
        )}
        <div className="foodlist">
          {pantry.groupedItems.map((group) => (
            <PantryCategorySection
              key={group.value}
              group={group}
              today={today}
              onEdit={pantry.editItem}
              onDelete={pantry.deleteItem}
            />
          ))}
        </div>
        {pantry.visibleItems.length === 0 && <EmptyState>No encontramos alimentos con ese filtro.</EmptyState>}
      </Card>
    </section>
  )
}
