import { useState } from 'react'
import { createMeasurement, type Measurement } from '@/features/measurements'
import { getErrorMessage, toFieldErrors, type FieldErrors } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, MEASUREMENT_ERROR_MESSAGES, MEASUREMENT_FORM_FIELDS } from '../constants'
import { toBmiPreview, toMeasurementDraft, toMeasurementForm, validateMeasurementForm } from '../lib/measurementForm'
import type { MeasurementForm, MeasurementFormField } from '../types'

// Prefills with the latest measurement; every save appends a new one so the history is preserved.
export function useMeasurementForm(latest: Measurement | null, onSaved: () => void) {
  const showToast = useToast()
  const [form, setForm] = useState<MeasurementForm>(() => toMeasurementForm(latest))
  const [isSaving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<MeasurementFormField>>({})

  const setField = <K extends keyof MeasurementForm>(field: K, value: MeasurementForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  const persist = async () => {
    const draft = toMeasurementDraft(form)
    if (!draft) return showToast(MEASUREMENT_ERROR_MESSAGES[validateMeasurementForm(form) ?? 'invalid_weight'])
    setSaving(true)
    try {
      await createMeasurement(draft)
      showToast(DIAGNOSIS_MESSAGES.measurementSaved)
      onSaved()
    } catch (error) {
      setFieldErrors(toFieldErrors(error, MEASUREMENT_FORM_FIELDS))
      showToast(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return {
    form,
    isSaving,
    fieldErrors,
    bmiPreview: toBmiPreview(form, latest),
    setField,
    submit: () => {
      if (!isSaving) void persist()
    },
  }
}
