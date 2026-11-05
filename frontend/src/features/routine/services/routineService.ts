import { getActiveGoal, getHealthConditions } from '@/features/diagnosis'
import { getLatestMeasurement } from '@/features/measurements'
import { todayIsoDate } from '@/shared/lib/date'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import type { GenerateRoutine, Routine } from '../types'
import { generateMockRoutine } from './mockRoutineGenerator'

export const generateRoutine: GenerateRoutine = generateMockRoutine

export const routineRepository = createUserScopedRepository<Routine | null>(STORAGE_ENTITIES.routines, () => null)

const pendingGenerations = new Map<string, Promise<Routine>>()

async function generateAndStore(userId: string): Promise<Routine> {
  const latest = getLatestMeasurement(userId)
  const routine = await generateRoutine({
    userId,
    startDate: todayIsoDate(),
    activityLevel: latest?.activityLevel ?? 'moderate',
    goalType: getActiveGoal(userId)?.type ?? null,
    healthConditions: getHealthConditions(userId).map((c) => c.description),
  })
  routineRepository(userId).write(routine)
  return routine
}

export function loadOrCreateRoutine(userId: string): Promise<Routine> {
  const stored = routineRepository(userId).read()
  if (stored) return Promise.resolve(stored)

  const pending = pendingGenerations.get(userId) ?? generateAndStore(userId).finally(() => pendingGenerations.delete(userId))
  pendingGenerations.set(userId, pending)
  return pending
}
