import { HEIGHT_RANGE_CM, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { Button, Card, CardHeader, InputField } from '@/shared/ui'
import { STEP_BUTTON_LABELS } from '../../constants'
import { useMeasurementForm } from '../../hooks/useMeasurementForm'
import type { SetupMode } from '../../types'
import { ActivityLevelPicker } from './ActivityLevelPicker'
import { BmiSummary } from './BmiSummary'

interface MeasurementTabProps {
  userId: string
  mode: SetupMode
  onStepSaved: () => void
}

export function MeasurementTab({ userId, mode, onStepSaved }: MeasurementTabProps) {
  const { form, latest, bmiPreview, setField, submit } = useMeasurementForm(userId, onStepSaved)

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
        <BmiSummary preview={bmiPreview} />
      </Card>
      <Card>
        <CardHeader title="♧ Nivel de actividad física" />
        <p className="muted small">Selecciona la opción que más se parece a tu semana habitual.</p>
        <ActivityLevelPicker value={form.activityLevel} onChange={(value) => setField('activityLevel', value)} />
        <Button variant="light" fullWidth onClick={submit}>
          {STEP_BUTTON_LABELS[mode]}
        </Button>
        {latest && <p className="small muted">Cada vez que guardas se crea una nueva medición en tu historial de progreso.</p>}
      </Card>
    </div>
  )
}
