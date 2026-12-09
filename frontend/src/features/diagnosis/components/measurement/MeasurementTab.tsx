import { useMeasurements, type Measurement } from '@/features/measurements'
import { FieldError, QueryFallback } from '@/shared/api'
import { HEIGHT_RANGE_CM, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { Button, Card, CardHeader, InputField } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, STEP_BUTTON_LABELS } from '../../constants'
import { useMeasurementForm } from '../../hooks/useMeasurementForm'
import type { SetupMode } from '../../types'
import { ActivityLevelPicker } from './ActivityLevelPicker'
import { BmiSummary } from './BmiSummary'

interface MeasurementTabProps {
  mode: SetupMode
  onStepSaved: () => void
}

interface MeasurementFormCardsProps extends MeasurementTabProps {
  latest: Measurement | null
}

function MeasurementFormCards({ latest, mode, onStepSaved }: MeasurementFormCardsProps) {
  const { form, isSaving, fieldErrors, bmiPreview, setField, submit } = useMeasurementForm(latest, onStepSaved)

  return (
    <div className="grid">
      <Card>
        <CardHeader title="▣ Medidas corporales" />
        <InputField
          id="weight"
          label="Peso actual"
          hint="kg"
          type="number"
          inputMode="decimal"
          min={WEIGHT_RANGE_KG.min}
          max={WEIGHT_RANGE_KG.max}
          step=".1"
          placeholder="Ej. 68.5"
          value={form.weightKg}
          onValueChange={(value) => setField('weightKg', value)}
        />
        <FieldError message={fieldErrors.weightKg} />
        <InputField
          id="height"
          label="Estatura"
          hint="cm"
          type="number"
          inputMode="numeric"
          min={HEIGHT_RANGE_CM.min}
          max={HEIGHT_RANGE_CM.max}
          placeholder="Ej. 172"
          value={form.heightCm}
          onValueChange={(value) => setField('heightCm', value)}
        />
        <FieldError message={fieldErrors.heightCm} />
        <BmiSummary preview={bmiPreview} />
      </Card>
      <Card>
        <CardHeader title="♧ Nivel de actividad física" />
        <p className="muted small">Selecciona la opción que más se parece a tu semana habitual.</p>
        <ActivityLevelPicker value={form.activityLevel} onChange={(value) => setField('activityLevel', value)} />
        <FieldError message={fieldErrors.activityLevel} />
        <Button variant="light" fullWidth disabled={isSaving} onClick={submit}>
          {isSaving ? DIAGNOSIS_MESSAGES.saving : STEP_BUTTON_LABELS[mode]}
        </Button>
        {latest && <p className="small muted">Cada vez que guardas se crea una nueva medición en tu historial de progreso.</p>}
      </Card>
    </div>
  )
}

// The form is mounted only after the history loads, so it can prefill with the latest measurement.
export function MeasurementTab({ mode, onStepSaved }: MeasurementTabProps) {
  const { query, latest } = useMeasurements()
  if (query.data === undefined) return <QueryFallback queries={[query]} loadingLabel={DIAGNOSIS_MESSAGES.loadingMeasurement} />
  return <MeasurementFormCards latest={latest} mode={mode} onStepSaved={onStepSaved} />
}
