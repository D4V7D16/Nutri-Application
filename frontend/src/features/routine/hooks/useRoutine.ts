import { useEffect, useState } from 'react'
import { loadOrCreateRoutine, routineRepository } from '../services/routineService'
import type { Routine, RoutineStatus } from '../types'

interface RoutineState {
  routine: Routine | null
  status: RoutineStatus
}

export function useRoutine(userId: string): RoutineState & { generate: () => void } {
  const [state, setState] = useState<RoutineState>(() => {
    const stored = routineRepository(userId).read()
    // If no routine stored, show 'ready' with null so the user sees the "Generar" button.
    return stored ? { routine: stored, status: 'ready' } : { routine: null, status: 'ready' }
  })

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
