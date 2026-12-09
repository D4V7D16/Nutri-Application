import { FieldError } from '@/shared/api'
import { Button, InputField, SelectField, TextAreaField } from '@/shared/ui'
import { CONDITION_LIMITS, CONDITION_TYPE_SELECT_OPTIONS, DIAGNOSIS_MESSAGES } from '../../constants'
import type { ConditionEditor } from '../../hooks/useConditionEditor'
import { getConditionTypeOption } from '../../lib/conditions'
import { ConditionDetailsFields } from './ConditionDetailsFields'

const SUGGESTIONS_ID = 'condition-suggestions'

export function ConditionForm({ editor }: { editor: ConditionEditor }) {
  const { draft, fieldErrors, setField } = editor
  const suggestions = draft.type === '' ? [] : getConditionTypeOption(draft.type).suggestions

  return (
    <div className="add-food-form">
      <h3>{editor.isEditing ? 'Editar condición' : 'Agregar condición'}</h3>
      <div className="grid">
        <div>
          <SelectField
            id="conditionType"
            label="Tipo de condición"
            value={draft.type}
            options={CONDITION_TYPE_SELECT_OPTIONS}
            onValueChange={(value) => setField('type', value)}
          />
          <FieldError message={fieldErrors.type} />
        </div>
        <div>
          <InputField
            id="conditionDescription"
            label="Descripción"
            placeholder="Escribe o elige una sugerencia"
            list={SUGGESTIONS_ID}
            maxLength={CONDITION_LIMITS.description}
            autoComplete="off"
            value={draft.description}
            onValueChange={(value) => setField('description', value)}
          />
          <FieldError message={fieldErrors.description} />
        </div>
        <ConditionDetailsFields draft={draft} fieldErrors={fieldErrors} setField={setField} />
      </div>
      <datalist id={SUGGESTIONS_ID}>
        {suggestions.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
      <TextAreaField
        id="conditionNotes"
        label="Alimentos o ejercicios que debes evitar"
        hint="Opcional"
        maxLength={CONDITION_LIMITS.notes}
        value={draft.notes}
        onValueChange={(value) => setField('notes', value)}
      />
      <FieldError message={fieldErrors.notes} />
      <div className="btnrow">
        <Button disabled={editor.isSaving} onClick={editor.submit}>
          {editor.isSaving ? DIAGNOSIS_MESSAGES.saving : 'Guardar condición'}
        </Button>
        <Button variant="secondary" disabled={editor.isSaving} onClick={editor.close}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}
