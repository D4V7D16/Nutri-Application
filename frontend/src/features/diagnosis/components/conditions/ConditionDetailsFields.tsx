import { FieldError } from '@/shared/api'
import { SelectField } from '@/shared/ui'
import { PROFESSIONAL_OPTIONS, SEVERITY_OPTIONS, TREATMENT_OPTIONS } from '../../constants'
import type { ConditionEditor } from '../../hooks/useConditionEditor'
import { asksTreatment, requiresSeverity } from '../../lib/conditions'

type ConditionDetailsFieldsProps = Pick<ConditionEditor, 'draft' | 'fieldErrors' | 'setField'>

// Severity and treatment only appear for the condition types that need them.
export function ConditionDetailsFields({ draft, fieldErrors, setField }: ConditionDetailsFieldsProps) {
  return (
    <>
      {requiresSeverity(draft.type) && (
        <div>
          <SelectField
            id="conditionSeverity"
            label="Severidad"
            value={draft.severity}
            options={SEVERITY_OPTIONS}
            onValueChange={(value) => setField('severity', value)}
          />
          <FieldError message={fieldErrors.severity} />
        </div>
      )}
      <div>
        <SelectField
          id="conditionProfessional"
          label="¿Te lo confirmó un profesional de la salud?"
          value={draft.diagnosedByProfessional}
          options={PROFESSIONAL_OPTIONS}
          onValueChange={(value) => setField('diagnosedByProfessional', value)}
        />
        <FieldError message={fieldErrors.diagnosedByProfessional} />
      </div>
      {asksTreatment(draft.type) && (
        <div>
          <SelectField
            id="conditionTreatment"
            label="¿Estás en tratamiento o tomas medicamentos por esto?"
            value={draft.underTreatment}
            options={TREATMENT_OPTIONS}
            onValueChange={(value) => setField('underTreatment', value)}
          />
          <FieldError message={fieldErrors.underTreatment} />
        </div>
      )}
    </>
  )
}
