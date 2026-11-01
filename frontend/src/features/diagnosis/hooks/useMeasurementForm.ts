import { useState } from 'react'
import { useMeasurements } from '@/features/measurements'
import { todayIsoDate } from '@/shared/lib/date'
import { useToast } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, MEASUREMENT_ERROR_MESSAGES } from '../constants'
import { toBmiPreview, toMeasurementDraft, toMeasurementForm, validateMeasurementForm } from '../lib/measurementForm'
import type { MeasurementForm } from '../types'

// Prefills with the latest measurement; every save appends a new one so the history is preserved.
export function useMeasurementForm(userId: string, onSaved: () => void) {
  const { latest, addMeasurement } = useMeasurements(userId)
  const showToast = useToast()
  const [form, setForm] = useState<MeasurementForm>(() => toMeasurementForm(latest))

  const setField = <K extends keyof MeasurementForm>(field: K, value: MeasurementForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const submit = () => {
    const error = validateMeasurementForm(form)
    const draft = toMeasurementDraft(form, todayIsoDate())
    if (error || !draft) return showToast(MEASUREMENT_ERROR_MESSAGES[error ?? 'invalid_weight'])
    addMeasurement(draft)
    showToast(DIAGNOSIS_MESSAGES.measurementSaved)
    onSaved()
  }

  return { form, latest, bmiPreview: toBmiPreview(form, latest), setField, submit }
}
