import { useState } from 'react'
import { clearPendingPersonalData, PERSONAL_DATA_FIELDS, type PendingPersonalData } from '@/features/auth'
import { getErrorMessage, invalidateQueries, QUERY_KEYS, setQueryData, toFieldErrors, type FieldErrors } from '@/shared/api'
import { useToast } from '@/shared/ui'
import { PROFILE_MESSAGES } from '../constants'
import { isSameProfileForm, toInitialProfileForm, toProfileForm, toProfileUpdate, validateProfileForm } from '../lib/profileForm'
import { updateProfile } from '../services/profileService'
import type { Profile, ProfileField, ProfileForm } from '../types'

// Edits stay local until saved; a successful save refreshes the cached profile and the signed-in user's name.
export function useProfileForm(profile: Profile, pending: PendingPersonalData | null) {
  const showToast = useToast()
  const [form, setForm] = useState<ProfileForm>(() => toInitialProfileForm(profile, pending))
  const [savedForm, setSavedForm] = useState<ProfileForm>(() => toProfileForm(profile))
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ProfileField>>(() => pending?.fieldErrors ?? {})
  const [isSaving, setSaving] = useState(false)

  const setField = <K extends ProfileField>(field: K, value: ProfileForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  const cancelChanges = () => {
    setForm(savedForm)
    setFieldErrors({})
  }

  const persist = async () => {
    const errors = validateProfileForm(form)
    const update = toProfileUpdate(form)
    setFieldErrors(errors)
    if (!update || Object.values(errors).some(Boolean)) return showToast(PROFILE_MESSAGES.invalid)

    setSaving(true)
    try {
      const saved = await updateProfile(update)
      setQueryData<Profile>(QUERY_KEYS.profile, () => saved)
      invalidateQueries(QUERY_KEYS.currentUser)
      clearPendingPersonalData()
      setForm(toProfileForm(saved))
      setSavedForm(toProfileForm(saved))
      showToast(PROFILE_MESSAGES.saved)
    } catch (error) {
      setFieldErrors(toFieldErrors(error, PERSONAL_DATA_FIELDS))
      showToast(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return {
    form,
    fieldErrors,
    isSaving,
    isDirty: !isSameProfileForm(form, savedForm),
    setField,
    cancelChanges,
    save: () => {
      if (!isSaving) void persist()
    },
  }
}
