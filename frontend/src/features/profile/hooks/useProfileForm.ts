
import { useState } from 'react'
import {
  AUTH_ERROR_MESSAGES,
  useAuth,
  type User,
} from '@/features/auth'
import { useToast } from '@/shared/ui'
import { PROFILE_MESSAGES } from '../constants'
import {
  getProfileFormErrors,
  isProfileFormValid,
  toProfileForm,
} from '../lib/profileForm'
import type { ProfileForm } from '../types'

export function useProfileForm(user: User) {
  const { updateProfile } = useAuth()
  const showToast = useToast()

  const [form, setForm] = useState<ProfileForm>(
    () => toProfileForm(user)
  )

  const [savedForm, setSavedForm] = useState<ProfileForm>(
    () => toProfileForm(user)
  )

  const [showErrors, setShowErrors] = useState(false)

  const errors = getProfileFormErrors(form)

  // Identificar cambios pendientes
  const isDirty =
    form.name !== savedForm.name ||
    form.email !== savedForm.email ||
    form.role !== savedForm.role

  const setField = <K extends keyof ProfileForm>(
    field: K,
    value: ProfileForm[K]
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  // Restaurar los últimos datos guardados
  const cancelChanges = () => {
    setForm({ ...savedForm })
    setShowErrors(false)
  }

  const save = () => {
    if (!isDirty) return

    setShowErrors(true)

    if (!isProfileFormValid(form)) {
      showToast(PROFILE_MESSAGES.invalid)
      return
    }

    const result = updateProfile(form)

    if (result.ok) {
      setSavedForm({ ...form })
      setShowErrors(false)
      showToast(PROFILE_MESSAGES.saved)
    } else {
      showToast(AUTH_ERROR_MESSAGES[result.error])
    }
  }

  return {
    form,
    setField,
    save,
    errors,
    showErrors,
    isDirty,
    cancelChanges,
  }
}
 