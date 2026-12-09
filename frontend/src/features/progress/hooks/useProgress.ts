import { useState } from 'react'
import { createMeasurement, MEASUREMENT_FIELDS, useMeasurements, type MeasurementField } from '@/features/measurements'
import { getErrorMessage, toFieldErrors, type FieldErrors } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { PROGRESS_MESSAGES } from '../constants'
import { isEntryInputValid, toMeasurementDraft } from '../lib/progressEntries'
import type { ProgressEntryInput } from '../types'

// Periodic weight entries on top of the measurement history; resolves true only when the entry was saved.
export function useProgress() {
  const { query, measurements, latest } = useMeasurements()
  const showToast = useToast()
  const [isSaving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<MeasurementField>>({})

  const saveEntry = async (input: ProgressEntryInput): Promise<boolean> => {
    setSaving(true)
    try {
      await createMeasurement(toMeasurementDraft(input))
      setFieldErrors({})
      showToast(PROGRESS_MESSAGES.saved)
      return true
    } catch (error) {
      setFieldErrors(toFieldErrors(error, MEASUREMENT_FIELDS))
      showToast(getErrorMessage(error))
      return false
    } finally {
      setSaving(false)
    }
  }

  const rejectEntry = (message: string): false => {
    showToast(message)
    return false
  }

  const addEntry = async (input: ProgressEntryInput): Promise<boolean> => {
    if (isSaving) return false
    if (!latest) return rejectEntry(PROGRESS_MESSAGES.missingBaseline)
    if (!isEntryInputValid(input)) return rejectEntry(PROGRESS_MESSAGES.invalid)
    return saveEntry(input)
  }

  return {
    query,
    entries: measurements,
    latest,
    isSaving,
    fieldErrors,
    addEntry,
  }
}
