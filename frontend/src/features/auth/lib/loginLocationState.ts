import type { LoginLocationState, LoginMode } from '../types'

const LOGIN_MODES: readonly LoginMode[] = ['login', 'signup', 'forgot']

// Router state is untyped and survives reloads, so only well-formed values are used.
export function readLoginLocationState(state: unknown): LoginLocationState {
  if (typeof state !== 'object' || state === null) return {}
  const { mode, notice } = state as Record<string, unknown>
  return {
    mode: LOGIN_MODES.find((candidate) => candidate === mode),
    notice: typeof notice === 'string' ? notice : undefined,
  }
}
