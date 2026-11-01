import { useState } from 'react'
import { WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { todayIsoDate } from '@/shared/lib/date'
import { Button, Card, CardHeader, InputField, SelectField } from '@/shared/ui'
import { DEFAULT_MOOD, MOOD_OPTIONS } from '../constants'
import type { ProgressEntryInput } from '../types'

interface NewEntryCardProps {
  onSave: (input: ProgressEntryInput) => boolean
}

export function NewEntryCard({ onSave }: NewEntryCardProps) {
  const [input, setInput] = useState<ProgressEntryInput>(() => ({ measuredAt: todayIsoDate(), weightKg: '', mood: DEFAULT_MOOD }))

  const setField = <K extends keyof ProgressEntryInput>(field: K, value: ProgressEntryInput[K]) => {
    setInput((current) => ({ ...current, [field]: value }))
  }

  const handleSave = () => {
    if (onSave(input)) setField('weightKg', '')
  }

  return (
    <Card>
      <CardHeader title="＋ Nuevo registro" />
      <InputField id="entryDate" label="Fecha" type="date" value={input.measuredAt} onValueChange={(value) => setField('measuredAt', value)} />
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
      <SelectField
        id="entryMood"
        label="¿Cómo te sentiste hoy?"
        value={input.mood}
        options={MOOD_OPTIONS}
        onValueChange={(value) => setField('mood', value)}
      />
      <Button fullWidth onClick={handleSave}>
        Guardar registro
      </Button>
    </Card>
  )
}
