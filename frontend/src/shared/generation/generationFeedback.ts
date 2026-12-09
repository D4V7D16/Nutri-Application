import { ApiError, getErrorMessage, type ApiErrorDetail } from '@/shared/api'
import { GENERATION_LIMIT_CODE, GENERATION_LIMIT_MESSAGES, PREREQUISITES_MISSING_CODE } from './constants'

const SECONDS_PER_MINUTE = 60

export interface GenerationFeedback {
  error: string
  notice: string
  missing: ApiErrorDetail[]
}

export interface GenerationCopy {
  generating: string
  generatingHint: string
  prerequisitesTitle: string
}

export const NO_GENERATION_FEEDBACK: GenerationFeedback = { error: '', notice: '', missing: [] }

function getLimitMessage(retryAfterSeconds: number | undefined): string {
  if (retryAfterSeconds === undefined) return GENERATION_LIMIT_MESSAGES.retryLater
  return GENERATION_LIMIT_MESSAGES.retryIn(Math.max(1, Math.ceil(retryAfterSeconds / SECONDS_PER_MINUTE)))
}

// Missing prerequisites become a checklist, the per-user generation limit a wait hint, anything else its message.
export function toFailureFeedback(error: unknown): GenerationFeedback {
  if (!(error instanceof ApiError)) return { ...NO_GENERATION_FEEDBACK, error: getErrorMessage(error) }
  if (error.code === PREREQUISITES_MISSING_CODE && error.details.length > 0) return { ...NO_GENERATION_FEEDBACK, missing: error.details }
  if (error.code === GENERATION_LIMIT_CODE) return { ...NO_GENERATION_FEEDBACK, error: getLimitMessage(error.retryAfterSeconds) }
  return { ...NO_GENERATION_FEEDBACK, error: error.message }
}
