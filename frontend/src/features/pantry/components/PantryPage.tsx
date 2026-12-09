import { QueryFallback } from '@/shared/api'
import { Button, Card, CardHeader, EmptyState, PageHeader, Pill } from '@/shared/ui'
import { PANTRY_MESSAGES } from '../constants'
import { usePantryPage, type PantryPageController } from '../hooks/usePantryPage'
import { AddFoodForm } from './AddFoodForm'
import { PantryCategorySection } from './PantryCategorySection'
import { PantryFilters } from './PantryFilters'

const NEW_ITEM_FORM_KEY = 'new'

function PantryInventory({ pantry }: { pantry: PantryPageController }) {
  if (pantry.query.data === undefined) return <QueryFallback queries={[pantry.query]} loadingLabel={PANTRY_MESSAGES.loading} />
  if (pantry.totalCount === 0) return <EmptyState>{PANTRY_MESSAGES.empty}</EmptyState>
  if (pantry.visibleItems.length === 0) return <EmptyState>{PANTRY_MESSAGES.noMatches}</EmptyState>

  return (
    <div className="foodlist">
      {pantry.groupedItems.map((group) => (
        <PantryCategorySection
          key={group.value}
          group={group}
          deletingId={pantry.deletingId}
          onEdit={pantry.editItem}
          onDelete={pantry.deleteItem}
        />
      ))}
    </div>
  )
}

export function PantryPage() {
  const pantry = usePantryPage()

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
            isSaving={pantry.isSaving}
            fieldErrors={pantry.fieldErrors}
            onFieldChange={pantry.clearFieldError}
            onSave={pantry.saveItem}
            onCancel={pantry.closeForm}
          />
        )}
        <PantryInventory pantry={pantry} />
      </Card>
    </section>
  )
}
