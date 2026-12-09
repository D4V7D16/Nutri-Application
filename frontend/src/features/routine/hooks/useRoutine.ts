import { setQueryData, useApiQuery } from '@/shared/api'
import { useGeneration } from '@/shared/generation'
import { ROUTINE_QUERY_KEY } from '../constants'
import { fetchCurrentRoutine, generateRoutine } from '../services/routineService'
import type { Routine } from '../types'

async function generateAndStoreRoutine(): Promise<void> {
  const routine = await generateRoutine()
  setQueryData<Routine | null>(ROUTINE_QUERY_KEY, () => routine)
}

// Current routine from the API plus on-demand generation.
export function useRoutine() {
  const query = useApiQuery(ROUTINE_QUERY_KEY, fetchCurrentRoutine)
  const { isGenerating, feedback, generate } = useGeneration({ request: generateAndStoreRoutine })

  return { query, routine: query.data ?? null, isGenerating, feedback, generate }
}
