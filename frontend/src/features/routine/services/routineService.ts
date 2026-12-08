import { getActiveGoal, getHealthConditions } from '@/features/diagnosis'
import { getLatestMeasurement } from '@/features/measurements'
import { todayIsoDate } from '@/shared/lib/date'
import { createUserScopedRepository, STORAGE_ENTITIES } from '@/shared/storage'
import { isRoutineCurrent } from '../lib/routineGeneration'
import type { GenerateRoutine, Routine } from '../types'
import { generateMockRoutine } from './mockRoutineGenerator'

export const generateRoutine: GenerateRoutine = generateMockRoutine

export const routineRepository = createUserScopedRepository<Routine | null>(STORAGE_ENTITIES.routines, () => null)

const pendingGenerations = new Map<string, Promise<Routine>>()

// The page checks the prerequisites first; this guard only protects against a stale screen.
async function generateAndStore(userId: string): Promise<Routine> {
  const latest = getLatestMeasurement(userId)
  const goal = getActiveGoal(userId)
  if (!latest || !goal) throw new Error('Routine prerequisites are missing')

  const routine = await generateRoutine({
    userId,
    startDate: todayIsoDate(),
    activityLevel: latest.activityLevel,
    goalType: goal.type,
    conditionTypes: getHealthConditions(userId).map((condition) => condition.type),
  })
  routineRepository(userId).write(routine)
  return routine
}

export function readCurrentRoutine(userId: string): Routine | null {
  const stored = routineRepository(userId).read()
  return isRoutineCurrent(stored, todayIsoDate()) ? stored : null
}

export function loadOrCreateRoutine(userId: string): Promise<Routine> {
  const current = readCurrentRoutine(userId)
  if (current) return Promise.resolve(current)

  const pending = pendingGenerations.get(userId) ?? generateAndStore(userId).finally(() => pendingGenerations.delete(userId))
  pendingGenerations.set(userId, pending)
  return pending
}
