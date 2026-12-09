import { formatNumber } from '@/shared/lib/format'
import { Button, Card, CardHeader } from '@/shared/ui'
import { formatDateRange } from '../lib/planDays'
import type { MealPlan } from '../types'
import { FallbackNotice, GenerationModeTag } from './GenerationMode'

interface WeeklyPlanSummaryCardProps {
  plan: MealPlan
  isGenerating: boolean
  onRegenerate: () => void
}

export function WeeklyPlanSummaryCard({ plan, isGenerating, onRegenerate }: WeeklyPlanSummaryCardProps) {
  return (
    <Card wide>
      <CardHeader title="Tu plan de esta semana" aside={<GenerationModeTag mode={plan.generationMode} />} />
      <p className="muted">
        {formatDateRange(plan.startDate, plan.endDate)} · Meta diaria: {formatNumber(plan.dailyKcalTarget)} kcal
      </p>
      <FallbackNotice mode={plan.generationMode} />
      <div className="btnrow">
        <Button variant="secondary" disabled={isGenerating} onClick={onRegenerate}>
          {isGenerating ? 'Generando…' : 'Generar nuevo plan'}
        </Button>
      </div>
    </Card>
  )
}
