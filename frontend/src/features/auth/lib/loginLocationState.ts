import { PASSWORD_RECOVERY_ENABLED } from '../constants'
import type { LoginLocationState, LoginMode } from '../types'

const LOGIN_MODES: readonly LoginMode[] = PASSWORD_RECOVERY_ENABLED ? ['login', 'signup', 'forgot'] : ['login', 'signup']

// Router state is untyped and survives reloads, so only well-formed values are used.
export function readLoginLocationState(state: unknown): LoginLocationState {
  if (typeof state !== 'object' || state === null) return {}
  const { mode, notice } = state as Record<string, unknown>
  return {
    mode: LOGIN_MODES.find((candidate) => candidate === mode),
    notice: typeof notice === 'string' ? notice : undefined,
  }
}
