import { useState } from 'react'
import { ACTIVITY_LEVEL_OPTIONS, type ActivityLevel, type MeasurementField } from '@/features/measurements'
import { FieldError, type FieldErrors } from '@/shared/api'
import { HEIGHT_RANGE_CM, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { todayIsoDate } from '@/shared/lib/date'
import { Button, Card, CardHeader, InputField, SelectField } from '@/shared/ui'
import { PROGRESS_MESSAGES } from '../constants'
import type { ProgressEntryInput } from '../types'

const DEFAULT_ACTIVITY_LEVEL: ActivityLevel = 'moderate'

const ACTIVITY_SELECT_OPTIONS = ACTIVITY_LEVEL_OPTIONS.map(({ value, label }) => ({ value, label }))

interface NewEntryCardProps {
  defaultHeightCm: number | null
  defaultActivityLevel: ActivityLevel | null
  isSaving: boolean
  fieldErrors: FieldErrors<MeasurementField>
  onSave: (input: ProgressEntryInput) => Promise<boolean>
}

export function NewEntryCard({ defaultHeightCm, defaultActivityLevel, isSaving, fieldErrors, onSave }: NewEntryCardProps) {
  const [input, setInput] = useState<ProgressEntryInput>(() => ({
    measuredAt: todayIsoDate(),
    weightKg: '',
    heightCm: defaultHeightCm !== null ? String(defaultHeightCm) : '',
    activityLevel: defaultActivityLevel ?? DEFAULT_ACTIVITY_LEVEL,
  }))

  const setField = <K extends keyof ProgressEntryInput>(field: K, value: ProgressEntryInput[K]) => {
    setInput((current) => ({ ...current, [field]: value }))
  }

  const handleSave = async () => {
    if (await onSave(input)) setField('weightKg', '')
  }

  return (
    <Card>
      <CardHeader title="+ Nuevo registro" />
      <InputField
        id="entryDate"
        label="Fecha"
        type="date"
        max={todayIsoDate()}
        value={input.measuredAt}
        onValueChange={(value) => setField('measuredAt', value)}
      />
      <FieldError message={fieldErrors.measuredAt} />
      <InputField
        id="entryWeight"
        label="Peso (kg)"
        type="number"
        min={WEIGHT_RANGE_KG.min}
        max={WEIGHT_RANGE_KG.max}
        step=".1"
        placeholder="Ej. 68.5"
        value={input.weightKg}
        onValueChange={(value) => setField('weightKg', value)}
      />
      <FieldError message={fieldErrors.weightKg} />
      <InputField
        id="entryHeight"
        label="Estatura (cm)"
        type="number"
        min={HEIGHT_RANGE_CM.min}
        max={HEIGHT_RANGE_CM.max}
        step="1"
        placeholder="Ej. 165"
        value={input.heightCm}
        onValueChange={(value) => setField('heightCm', value)}
      />
      <FieldError message={fieldErrors.heightCm} />
      <SelectField
        id="entryActivity"
        label="Nivel de actividad"
        value={input.activityLevel}
        options={ACTIVITY_SELECT_OPTIONS}
        onValueChange={(value) => setField('activityLevel', value)}
      />
      <FieldError message={fieldErrors.activityLevel} />
      <Button fullWidth disabled={isSaving} onClick={() => void handleSave()}>
        {isSaving ? PROGRESS_MESSAGES.saving : 'Guardar registro'}
      </Button>
    </Card>
  )
}
