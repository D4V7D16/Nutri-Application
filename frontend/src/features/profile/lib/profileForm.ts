import { getBirthDateError, getSexError, type PendingPersonalData, type PersonalData } from '@/features/auth'
import type { FieldErrors } from '@/shared/api'
import { NAME_REQUIRED_MESSAGE } from '../constants'
import type { Profile, ProfileField, ProfileForm } from '../types'

// The server profile is the source of truth: signup leaves birthDate and sex null when saving them failed.
export function isPersonalDataIncomplete(profile: Profile): boolean {
  return profile.birthDate === null || profile.sex === null
}

export function toProfileForm(profile: Profile): ProfileForm {
  return { name: profile.name, birthDate: profile.birthDate ?? '', sex: profile.sex ?? '' }
}

// Signup data the backend rejected takes precedence, so the user corrects what they typed instead of retyping it.
export function toInitialProfileForm(profile: Profile, pending: PendingPersonalData | null): ProfileForm {
  return pending ? { ...pending.draft } : toProfileForm(profile)
}

export function isSameProfileForm(left: ProfileForm, right: ProfileForm): boolean {
  return left.name === right.name && left.birthDate === right.birthDate && left.sex === right.sex
}

export function validateProfileForm(form: ProfileForm): FieldErrors<ProfileField> {
  return {
    name: form.name.trim() === '' ? NAME_REQUIRED_MESSAGE : undefined,
    birthDate: getBirthDateError(form.birthDate),
    sex: getSexError(form.sex),
  }
}

// Returns null while the form is incomplete, so only a full PUT body is ever sent.
export function toProfileUpdate(form: ProfileForm): PersonalData | null {
  if (form.sex === '' || form.birthDate === '' || form.name.trim() === '') return null
  return { name: form.name.trim(), birthDate: form.birthDate, sex: form.sex }
}
