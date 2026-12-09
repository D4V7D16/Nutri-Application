import { QUERY_KEYS, useApiQuery } from '@/shared/api'
import { fetchProfile } from '../services/profileService'

export function useProfile() {
  return useApiQuery(QUERY_KEYS.profile, fetchProfile)
}
