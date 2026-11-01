import type { User } from '@/features/auth'
import type { ProfileForm } from '../types'

export function toProfileForm(user: User): ProfileForm {
  return { name: user.name, email: user.email, role: user.role }
}

export function isProfileFormValid(form: ProfileForm): boolean {
  return form.name.trim() !== '' && form.email.trim().includes('@')
}
