import { daysAgoTimestamp } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { conditionsRepository } from './conditionsService'
import { goalsRepository } from './goalsService'

const DEMO_SEED_DAYS_AGO = 11

// Writes the demo data straight to storage so seeding never produces warnings.
export function seedDemoHealthSetup(userId: string): void {
  const createdAt = daysAgoTimestamp(DEMO_SEED_DAYS_AGO)
  conditionsRepository(userId).write([
    {
      id: createId(),
      type: 'intolerance',
      description: 'lactosa',
      severity: 'mild',
      diagnosedByProfessional: 'yes',
      underTreatment: null,
      notes: '',
      createdAt,
      updatedAt: createdAt,
    },
  ])
  goalsRepository(userId).write([
    { id: createId(), type: 'maintain', targetWeightKg: null, targetDate: null, status: 'active', createdAt },
  ])
}
