import type { ActivityLevel } from '@/features/measurements'

export interface ProgressEntryInput {
  measuredAt: string
  weightKg: string
  heightCm: string
  activityLevel: ActivityLevel
}
