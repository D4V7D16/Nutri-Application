import { formatDateRange } from '@/shared/lib/format'
import { Button, Card, CardHeader, Tag } from '@/shared/ui'
import { ROUTINE_LEVEL_LABELS, ROUTINE_MESSAGES } from '../constants'
import type { Routine } from '../types'

interface RoutineSummaryCardProps {
  routine: Routine
  isGenerating: boolean
  onRegenerate: () => void
}

export function RoutineSummaryCard({ routine, isGenerating, onRegenerate }: RoutineSummaryCardProps) {
  return (
    <Card wide>
      <CardHeader
        title="Tu rutina de esta semana"
        aside={routine.generationMode === 'ai' ? <Tag>{ROUTINE_MESSAGES.generatedWithAi}</Tag> : undefined}
      />
      <p className="muted">
        {formatDateRange(routine.startDate, routine.endDate)} · {ROUTINE_LEVEL_LABELS[routine.level]}
      </p>
      {routine.generationMode === 'fallback' && (
        <p className="notice" role="status">
          {ROUTINE_MESSAGES.fallback}
        </p>
      )}
      <div className="btnrow">
        <Button variant="secondary" disabled={isGenerating} onClick={onRegenerate}>
          {isGenerating ? 'Generando…' : 'Regenerar rutina'}
        </Button>
      </div>
    </Card>
  )
}
