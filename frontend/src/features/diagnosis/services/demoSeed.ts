import { evaluateConditionWarnings } from '@/features/warnings'
import { daysAgoTimestamp } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import type { HealthCondition } from '../types'
import { conditionsRepository } from './conditionsService'
import { goalsRepository } from './goalsService'

const DEMO_SEED_DAYS_AGO = 11

type DemoCondition = Omit<HealthCondition, 'id' | 'createdAt' | 'updatedAt'>

const DEMO_CONDITIONS: readonly DemoCondition[] = [
  { type: 'intolerance', description: 'lactosa', severity: 'mild', diagnosedByProfessional: 'yes', underTreatment: null, notes: '' },
  { type: 'allergy', description: 'maní', severity: 'severe', diagnosedByProfessional: 'yes', underTreatment: null, notes: 'Evitar productos con trazas de maní.' },
  { type: 'disease', description: 'hipotiroidismo', severity: null, diagnosedByProfessional: 'yes', underTreatment: true, notes: '' },
]

// Writes the demo data and runs the real condition rules so the demo shows sample warnings.
export function seedDemoHealthSetup(userId: string): void {
  const createdAt = daysAgoTimestamp(DEMO_SEED_DAYS_AGO)
  const conditions = DEMO_CONDITIONS.map((condition) => ({ ...condition, id: createId(), createdAt, updatedAt: createdAt }))
  conditionsRepository(userId).write(conditions)
  conditions.forEach((condition) => evaluateConditionWarnings(userId, condition))
  goalsRepository(userId).write([
    { id: createId(), type: 'maintain', targetWeightKg: null, targetDate: null, status: 'active', createdAt },
  ])
}
