import { daysAgoTimestamp } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { createUserScopedRepository, LEGACY_STORAGE_ENTITIES } from '@/shared/storage'
import type { Goal, HealthCondition, HealthConditionInput } from '../types'

// Compatibility layer for features/plan, which still reads conditions and goals synchronously from local storage.
const legacyConditionsRepository = createUserScopedRepository<HealthCondition[]>(LEGACY_STORAGE_ENTITIES.healthConditions, () => [])

const legacyGoalsRepository = createUserScopedRepository<Goal[]>(LEGACY_STORAGE_ENTITIES.goals, () => [])

const DEMO_SEED_DAYS_AGO = 11

const DEMO_CONDITIONS: readonly HealthConditionInput[] = [
  { type: 'intolerance', description: 'lactosa', severity: 'mild', diagnosedByProfessional: 'yes', underTreatment: null, notes: '' },
  { type: 'allergy', description: 'maní', severity: 'severe', diagnosedByProfessional: 'yes', underTreatment: null, notes: 'Evitar productos con trazas de maní.' },
  { type: 'disease', description: 'hipotiroidismo', severity: null, diagnosedByProfessional: 'yes', underTreatment: true, notes: '' },
]

export function getHealthConditions(userId: string): HealthCondition[] {
  return legacyConditionsRepository(userId).read()
}

export function getActiveGoal(userId: string): Goal | null {
  return legacyGoalsRepository(userId).read().find((goal) => goal.status === 'active') ?? null
}

export function seedDemoHealthSetup(userId: string): void {
  const createdAt = daysAgoTimestamp(DEMO_SEED_DAYS_AGO)
  legacyConditionsRepository(userId).write(
    DEMO_CONDITIONS.map((condition) => ({ ...condition, id: createId(), createdAt, updatedAt: createdAt })),
  )
  legacyGoalsRepository(userId).write([
    { id: createId(), type: 'maintain', targetWeightKg: null, targetDate: null, status: 'active', createdAt },
  ])
}
