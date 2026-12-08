import { addDays } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { ROUTINE_LENGTH_DAYS } from '../constants'
import { buildRoutineDays, resolveRoutineLevel } from '../lib/routineGeneration'
import type { GenerateRoutine } from '../types'

// Simulated generator: level from activity and conditions, plus the exercise that supports the goal.
export const generateMockRoutine: GenerateRoutine = async (input) => {
  const level = resolveRoutineLevel(input)
  return {
    id: createId(),
    userId: input.userId,
    level,
    startDate: input.startDate,
    endDate: addDays(input.startDate, ROUTINE_LENGTH_DAYS - 1),
    createdAt: new Date().toISOString(),
    days: buildRoutineDays(level, input),
  }
}
