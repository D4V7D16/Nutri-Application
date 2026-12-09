import { Tag } from '@/shared/ui'
import { WEEKLY_PLAN_MESSAGES } from '../constants'
import type { GenerationMode } from '../types'

export function GenerationModeTag({ mode }: { mode: GenerationMode }) {
  return mode === 'ai' ? <Tag>{WEEKLY_PLAN_MESSAGES.generatedWithAi}</Tag> : <Tag tone="warn">Plan base</Tag>
}

export function FallbackNotice({ mode }: { mode: GenerationMode }) {
  if (mode !== 'fallback') return null
  return (
    <p className="notice" role="status">
      {WEEKLY_PLAN_MESSAGES.fallback}
    </p>
  )
}
