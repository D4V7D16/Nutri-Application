import type { ActivityLevel, Mood } from '@/features/measurements'

export interface ProgressEntryInput {
  measuredAt: string
  weightKg: string
  heightCm: string
  activityLevel: ActivityLevel
  mood: Mood
}

export type ProgressSaveResult = 'saved' | 'invalid' | 'missing_baseline'
