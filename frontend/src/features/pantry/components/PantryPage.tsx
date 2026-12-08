import { useRequiredUser } from '@/features/auth'
import { todayIsoDate } from '@/shared/lib/date'
import { Button, Card, CardHeader, EmptyState, PageHeader, Pill } from '@/shared/ui'
import { usePantryPage } from '../hooks/usePantryPage'
import { AddFoodForm } from './AddFoodForm'
import { PantryFilters } from './PantryFilters'
import { PantryItemRow } from './PantryItemRow'

export function PantryPage() {
  const user = useRequiredUser()
  const pantry = usePantryPage(user.id)
  const today = todayIsoDate()

  return (
    <section>
      <PageHeader
        eyebrow="Gestión de alimentos · HU-03"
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
        {pantry.isFormOpen && <AddFoodForm onSave={pantry.saveItem} onCancel={pantry.closeForm} />}
        <div className="foodlist">
          {pantry.visibleItems.map((item) => (
            <PantryItemRow key={item.id} item={item} today={today} onDelete={pantry.deleteItem} onEdit={pantry.editItem} />
          ))}
        </div>
        {pantry.visibleItems.length === 0 && <EmptyState>No encontramos alimentos con ese filtro.</EmptyState>}
      </Card>
    </section>
  )
}
