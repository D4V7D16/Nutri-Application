
import type { User } from '@/features/auth'
import type { ProfileForm } from '../types'

export function toProfileForm(user: User): ProfileForm {
  return {
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export function getProfileFormErrors(form: ProfileForm) {
  const name = !form.name.trim()
    ? 'El nombre es obligatorio.'
    : ''

  const email = !form.email.trim()
    ? 'El correo electrónico es obligatorio.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ? 'Ingresa un correo electrónico válido.'
      : ''

  return { name, email }
}

export function isProfileFormValid(form: ProfileForm): boolean {
  const errors = getProfileFormErrors(form)
  return !errors.name && !errors.email
}
