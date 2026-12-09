import type { Sex } from '@/features/auth'

export interface Profile {
  name: string
  email: string
  birthDate: string | null
  sex: Sex | null
}

export interface ProfileUpdate {
  name: string
  birthDate: string
  sex: Sex
}

export interface ProfileForm {
  name: string
  birthDate: string
  sex: Sex | ''
}

export type ProfileField = keyof ProfileForm

export interface AlertPreferences {
  mealReminders: boolean
  expiryAlerts: boolean
  tips: boolean
}

export interface AlertOption {
  key: keyof AlertPreferences
  title: string
  description: string
}
