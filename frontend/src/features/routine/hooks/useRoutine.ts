import { useEffect, useState } from 'react'
import { loadOrCreateRoutine, readCurrentRoutine, routineRepository } from '../services/routineService'
import type { Routine, RoutineStatus } from '../types'

interface RoutineState {
  routine: Routine | null
  status: RoutineStatus
}

export function useRoutine(userId: string): RoutineState & { generate: () => void } {
  // Without a current routine (none yet, or its week ended) the page shows the "Generar" button.
  const [state, setState] = useState<RoutineState>(() => ({ routine: readCurrentRoutine(userId), status: 'ready' }))

  const isGenerating = state.status === 'loading'

  useEffect(() => {
    if (!isGenerating) return
    let isActive = true
    loadOrCreateRoutine(userId)
      .then((routine) => isActive && setState({ routine, status: 'ready' }))
      .catch(() => isActive && setState({ routine: null, status: 'error' }))
    return () => {
      isActive = false
    }
  }, [userId, isGenerating])

  const generate = () => {
    routineRepository(userId).write(null)
    setState({ routine: null, status: 'loading' })
  }

  return { ...state, generate }
}
