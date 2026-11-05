import { addDays } from '@/shared/lib/date'
import { createId } from '@/shared/lib/id'
import { buildMockDays, ROUTINE_LENGTH_DAYS } from '../constants'
import type { GenerateRoutine } from '../types'

export const generateMockRoutine: GenerateRoutine = async (input) => ({
  id: createId(),
  userId: input.userId,
  startDate: input.startDate,
  endDate: addDays(input.startDate, ROUTINE_LENGTH_DAYS - 1),
  createdAt: new Date().toISOString(),
  days: buildMockDays(),
})
