import type { PersonalData } from '@/features/auth'
import { apiRequest } from '@/shared/api'
import type { Profile } from '../types'

export async function fetchProfile(): Promise<Profile> {
  const { profile } = await apiRequest<{ profile: Profile }>('/profile')
  return profile
}

export async function updateProfile(update: PersonalData): Promise<Profile> {
  const { profile } = await apiRequest<{ profile: Profile }>('/profile', { method: 'PUT', body: update })
  return profile
}
