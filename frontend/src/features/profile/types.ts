import type { UserRole } from '@/features/auth'

export interface ProfileForm {
  name: string
  email: string
  role: UserRole
}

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
