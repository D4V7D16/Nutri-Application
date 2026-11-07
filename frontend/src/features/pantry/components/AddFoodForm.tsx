import { useState } from 'react'
import { Button, InputField, SelectField } from '@/shared/ui'
import { PANTRY_CATEGORIES, PANTRY_UNITS } from '../constants'
import { toPantryDraft } from '../lib/pantryItems'
import type { PantryItem, PantryItemDraft } from '../types'

interface AddFoodFormProps {
  item: PantryItem | null
  onSave: (draft: PantryItemDraft) => void
  onCancel: () => void
}

// Remounted with a key per edited item, so the draft only needs a lazy initial state.
export function AddFoodForm({ item, onSave, onCancel }: AddFoodFormProps) {
  const [draft, setDraft] = useState<PantryItemDraft>(() => toPantryDraft(item))

  const setField = <K extends keyof PantryItemDraft>(field: K, value: PantryItemDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  return (
    <div className="add-food-form">
      <h3>{item ? 'Editar alimento' : 'Añadir alimento'}</h3>
      <div className="grid">
        <InputField
          id="foodName"
          label="Nombre del alimento"
          placeholder="Ej. Banano"
          value={draft.name}
          onValueChange={(value) => setField('name', value)}
        />
        <InputField
          id="foodQty"
          label="Cantidad"
          type="number"
          min="0.01"
          step="any"
          value={draft.quantityValue}
          onValueChange={(value) => setField('quantityValue', value)}
        />
        <SelectField
          id="foodUnit"
          label="Unidad"
          value={draft.unit}
          options={PANTRY_UNITS}
          onValueChange={(value) => setField('unit', value)}
        />
        <SelectField
          id="foodCat"
          label="Categoría (opcional)"
          value={draft.category}
          options={PANTRY_CATEGORIES}
          onValueChange={(value) => setField('category', value)}
        />
        <InputField
          id="foodExpiry"
          label="Vencimiento (opcional)"
          type="date"
          value={draft.expiryDate}
          onValueChange={(value) => setField('expiryDate', value)}
        />
      </div>
      <div className="btnrow">
        <Button onClick={() => onSave(draft)}>{item ? 'Guardar cambios' : 'Guardar alimento'}</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}
