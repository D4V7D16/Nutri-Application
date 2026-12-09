import { useRef, useState } from 'react'
import { getErrorMessage, setQueryData, useApiQuery, type ApiErrorDetail } from '@/shared/api'
import { ROUTINE_QUERY_KEY } from '../constants'
import { getMissingPrerequisites } from '../lib/routineDays'
import { fetchCurrentRoutine, generateRoutine } from '../services/routineService'
import type { Routine } from '../types'

interface GenerationFeedback {
  error: string
  missing: ApiErrorDetail[]
}

const NO_FEEDBACK: GenerationFeedback = { error: '', missing: [] }

function toFailureFeedback(error: unknown): GenerationFeedback {
  const missing = getMissingPrerequisites(error)
  return missing.length > 0 ? { error: '', missing } : { error: getErrorMessage(error), missing: [] }
}

// Current routine from the API plus on-demand generation; the ref blocks a second request while one is running.
export function useRoutine() {
  const query = useApiQuery(ROUTINE_QUERY_KEY, fetchCurrentRoutine)
  const [isGenerating, setGenerating] = useState(false)
  const [feedback, setFeedback] = useState<GenerationFeedback>(NO_FEEDBACK)
  const inFlight = useRef(false)

  const generate = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setGenerating(true)
    setFeedback(NO_FEEDBACK)
    try {
      const routine = await generateRoutine()
      setQueryData<Routine | null>(ROUTINE_QUERY_KEY, () => routine)
    } catch (error) {
      setFeedback(toFailureFeedback(error))
    } finally {
      inFlight.current = false
      setGenerating(false)
    }
  }

  return { query, routine: query.data ?? null, isGenerating, feedback, generate }
}
