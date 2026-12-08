import { useState } from 'react'
import { Button, InputField, SelectField } from '@/shared/ui'
import {
  DEFAULT_PANTRY_CATEGORY,
  PANTRY_CATEGORIES,
  PANTRY_UNITS,
} from '../constants'
import type { PantryCategory, PantryItemDraft, PantryUnit } from '../types'

const EMPTY_DRAFT: PantryItemDraft = {name: '', quantity: '', unit: 'unit', category: DEFAULT_PANTRY_CATEGORY, expiryDate: '',
}

interface AddFoodFormProps {
  onSave: (draft: PantryItemDraft) => void
  onCancel: () => void
}

export function AddFoodForm({ onSave, onCancel }: AddFoodFormProps) {
  const [draft, setDraft] = useState<PantryItemDraft>(EMPTY_DRAFT)

  const setField = <K extends keyof PantryItemDraft>(field: K, value: PantryItemDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  return (
    <div className="add-food-form">
      <h3>Añadir alimento</h3>
      <div className="grid">
        <InputField
          id="foodName"
          label="Nombre"
          placeholder="Ej. Banano"
          autoFocus
          value={draft.name}
          onValueChange={(value) => setField('name', value)}
        />
        <InputField
          id="foodQty"
          label="Cantidad"
          placeholder="Ej. 4 unidades"
          value={draft.quantity}
          onValueChange={(value) => setField('quantity', value)}
        />

        <SelectField
          id="foodUnit"
          label="Unidad de medida"
          value={draft.unit}
          options={PANTRY_UNITS}
          onValueChange={(value) => setField('unit', value as PantryUnit)}
        />

        <SelectField
          id="foodCat"
          label="Categoría"
          value={draft.category ?? DEFAULT_PANTRY_CATEGORY}
          options={PANTRY_CATEGORIES}
          onValueChange={(value) => setField('category', value as PantryCategory)}
        />
        <InputField
          id="foodExpiry"
          label="Vencimiento (opcional)"
          type="date"
          value={draft.expiryDate ?? ''}
          onValueChange={(value) => setField('expiryDate', value)}
        />
      </div>
      <div className="btnrow">
        <Button onClick={() => onSave(draft)}>Guardar alimento</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}
