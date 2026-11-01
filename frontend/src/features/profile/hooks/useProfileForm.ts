import { useState } from 'react'
import { AUTH_ERROR_MESSAGES, useAuth, type User } from '@/features/auth'
import { useToast } from '@/shared/ui'
import { PROFILE_MESSAGES } from '../constants'
import { isProfileFormValid, toProfileForm } from '../lib/profileForm'
import type { ProfileForm } from '../types'

export function useProfileForm(user: User) {
  const { updateProfile } = useAuth()
  const showToast = useToast()
  const [form, setForm] = useState<ProfileForm>(() => toProfileForm(user))

  const setField = <K extends keyof ProfileForm>(field: K, value: ProfileForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const save = () => {
    if (!isProfileFormValid(form)) return showToast(PROFILE_MESSAGES.invalid)
    const result = updateProfile(form)
    showToast(result.ok ? PROFILE_MESSAGES.saved : AUTH_ERROR_MESSAGES[result.error])
  }

  return { form, setField, save }
}
