import { useState } from 'react'
import { FieldError, type FieldErrors } from '@/shared/api'
import { Button, InputField, SelectField } from '@/shared/ui'
import { PANTRY_CATEGORIES, PANTRY_MESSAGES, PANTRY_UNITS } from '../constants'
import { toPantryDraft } from '../lib/pantryItems'
import type { PantryFormField, PantryItem, PantryItemDraft } from '../types'

interface AddFoodFormProps {
  item: PantryItem | null
  isSaving: boolean
  fieldErrors: FieldErrors<PantryFormField>
  onFieldChange: (field: PantryFormField) => void
  onSave: (draft: PantryItemDraft) => void
  onCancel: () => void
}

const DRAFT_TO_FORM_FIELD: Record<keyof PantryItemDraft, PantryFormField> = {
  name: 'name',
  quantityValue: 'quantity',
  unit: 'unit',
  category: 'category',
}

// Remounted with a key per edited item, so the draft only needs a lazy initial state.
export function AddFoodForm({ item, isSaving, fieldErrors, onFieldChange, onSave, onCancel }: AddFoodFormProps) {
  const [draft, setDraft] = useState<PantryItemDraft>(() => toPantryDraft(item))

  const setField = <K extends keyof PantryItemDraft>(field: K, value: PantryItemDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }))
    onFieldChange(DRAFT_TO_FORM_FIELD[field])
  }

  return (
    <div className="add-food-form">
      <h3>{item ? 'Editar alimento' : 'Añadir alimento'}</h3>
      <div className="grid">
        <div>
          <InputField
            id="foodName"
            label="Nombre del alimento"
            placeholder="Ej. Banano"
            maxLength={100}
            value={draft.name}
            onValueChange={(value) => setField('name', value)}
          />
          <FieldError message={fieldErrors.name} />
        </div>
        <div>
          <InputField
            id="foodQty"
            label="Cantidad"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="any"
            value={draft.quantityValue}
            onValueChange={(value) => setField('quantityValue', value)}
          />
          <FieldError message={fieldErrors.quantity} />
        </div>
        <div>
          <SelectField
            id="foodUnit"
            label="Unidad"
            value={draft.unit}
            options={PANTRY_UNITS}
            onValueChange={(value) => setField('unit', value)}
          />
          <FieldError message={fieldErrors.unit} />
        </div>
        <div>
          <SelectField
            id="foodCat"
            label="Categoría (opcional)"
            value={draft.category}
            options={PANTRY_CATEGORIES}
            onValueChange={(value) => setField('category', value)}
          />
          <FieldError message={fieldErrors.category} />
        </div>
      </div>
      <div className="btnrow">
        <Button disabled={isSaving} onClick={() => onSave(draft)}>
          {isSaving ? PANTRY_MESSAGES.saving : item ? 'Guardar cambios' : 'Guardar alimento'}
        </Button>
        <Button variant="secondary" disabled={isSaving} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}
