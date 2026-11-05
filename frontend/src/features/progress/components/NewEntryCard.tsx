import { useState } from 'react'
import { ACTIVITY_LEVEL_OPTIONS, type ActivityLevel } from '@/features/measurements'
import { HEIGHT_RANGE_CM, WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { todayIsoDate } from '@/shared/lib/date'
import { Button, Card, CardHeader, InputField, SelectField } from '@/shared/ui'
import { DEFAULT_MOOD, MOOD_OPTIONS } from '../constants'
import type { ProgressEntryInput } from '../types'

interface NewEntryCardProps {
  onSave: (input: ProgressEntryInput) => boolean
  defaultHeightCm: number | null
  defaultActivityLevel: ActivityLevel
}

export function NewEntryCard({ onSave, defaultHeightCm, defaultActivityLevel }: NewEntryCardProps) {
  const [input, setInput] = useState<ProgressEntryInput>(() => ({
    measuredAt: todayIsoDate(),
    weightKg: '',
    heightCm: defaultHeightCm !== null ? String(defaultHeightCm) : '',
    activityLevel: defaultActivityLevel,
    mood: DEFAULT_MOOD,
  }))

  const setField = <K extends keyof ProgressEntryInput>(field: K, value: ProgressEntryInput[K]) => {
    setInput((current) => ({ ...current, [field]: value }))
  }

  const handleSave = () => {
    if (onSave(input)) setField('weightKg', '')
  }

  const activityOptions = ACTIVITY_LEVEL_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))

  return (
    <Card>
      <CardHeader title="+ Nuevo registro" />
      <InputField id="entryDate" label="Fecha" type="date" value={input.measuredAt} onValueChange={(v) => setField('measuredAt', v)} />
      <InputField
        id="entryWeight"
        label="Peso (kg)"
        type="number"
        min={WEIGHT_RANGE_KG.min}
        max={WEIGHT_RANGE_KG.max}
        step=".1"
        placeholder="Ej. 68.5"
        value={input.weightKg}
        onValueChange={(v) => setField('weightKg', v)}
      />
      <InputField
        id="entryHeight"
        label="Estatura (cm)"
        type="number"
        min={HEIGHT_RANGE_CM.min}
        max={HEIGHT_RANGE_CM.max}
        step="1"
        placeholder="Ej. 165"
        value={input.heightCm}
        onValueChange={(v) => setField('heightCm', v)}
      />
      <SelectField
        id="entryActivity"
        label="Nivel de actividad"
        value={input.activityLevel}
        options={activityOptions}
        onValueChange={(v) => setField('activityLevel', v as ActivityLevel)}
      />
      <SelectField
        id="entryMood"
        label="Como te sentiste hoy?"
        value={input.mood}
        options={MOOD_OPTIONS}
        onValueChange={(v) => setField('mood', v)}
      />
      <Button fullWidth onClick={handleSave}>
        Guardar registro
      </Button>
    </Card>
  )
}
