import { formatDecimal } from '@/shared/lib/format'
import { Card, CardHeader, Stat, StatGrid } from '@/shared/ui'

interface ProgressSummaryCardProps {
  currentWeightKg: number | null
  entryCount: number
  planDay: number
}

export function ProgressSummaryCard({ currentWeightKg, entryCount, planDay }: ProgressSummaryCardProps) {
  return (
    <Card>
      <CardHeader title="📈 Resumen actual" />
      <StatGrid>
        <Stat value={currentWeightKg === null ? '—' : `${formatDecimal(currentWeightKg)} kg`} label="Peso registrado" />
        <Stat value={entryCount} label="Registros" />
        <Stat value={planDay} label="Día del plan" />
      </StatGrid>
      <p className="small muted">
        Registra periódicamente tus datos para visualizar tendencias. Las variaciones diarias son normales.
      </p>
    </Card>
  )
}
