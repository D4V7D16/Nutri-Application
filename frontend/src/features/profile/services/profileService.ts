import { apiRequest } from '@/shared/api'
import type { Profile, ProfileUpdate } from '../types'

export async function fetchProfile(): Promise<Profile> {
  const { profile } = await apiRequest<{ profile: Profile }>('/profile')
  return profile
}

export async function updateProfile(update: ProfileUpdate): Promise<Profile> {
  const { profile } = await apiRequest<{ profile: Profile }>('/profile', { method: 'PUT', body: update })
  return profile
}
