import { formatNumber } from '@/shared/lib/format'
import { Card, CardHeader, ProgressBar } from '@/shared/ui'
import type { CalorieSummary } from '../types'

export function CaloriesCard({ summary }: { summary: CalorieSummary }) {
  return (
    <Card>
      <CardHeader title="◉ Calorías del día" aside={<span className="small muted">Meta diaria</span>} />
      <div className="calories">
        <strong>{formatNumber(summary.consumed)}</strong>
        <span>
          / <span>{formatNumber(summary.target)}</span> kcal
        </span>
        <div className="remaining">
          <strong>{formatNumber(summary.remaining)} kcal</strong>
          <small>restantes</small>
        </div>
      </div>
      <ProgressBar percent={summary.percent} />
      <div className="split small muted">
        <span>{summary.percent}% de tu meta</span>
        <span>Objetivo: déficit ligero</span>
      </div>
    </Card>
  )
}
