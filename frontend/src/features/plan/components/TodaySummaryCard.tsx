import { Card, CardHeader, Stat, StatGrid } from '@/shared/ui'
import { DAILY_MOVEMENT_MINUTES } from '../constants'
import type { CalorieSummary } from '../types'

interface TodaySummaryCardProps {
  summary: CalorieSummary
  pantryCount: number | null
}

export function TodaySummaryCard({ summary, pantryCount }: TodaySummaryCardProps) {
  return (
    <Card>
      <CardHeader title="♧ Resumen de hoy" />
      <StatGrid>
        <Stat value={`${summary.completedMeals}/${summary.totalMeals}`} label="Comidas" />
        <Stat value={pantryCount ?? '—'} label="Alimentos" />
        <Stat value={`${DAILY_MOVEMENT_MINUTES}m`} label="Movimiento" />
      </StatGrid>
      <div className="notice">
        💚 Los planes son orientativos. Ajusta las porciones a tus necesidades y consulta a un profesional de nutrición.
      </div>
    </Card>
  )
}
