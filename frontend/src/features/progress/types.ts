import type { Mood } from '@/features/measurements'

export interface ProgressEntryInput {
  measuredAt: string
  weightKg: string
  mood: Mood
}

export type ProgressSaveResult = 'saved' | 'invalid' | 'missing_baseline'
