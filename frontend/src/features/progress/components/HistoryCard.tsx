import type { Measurement } from '@/features/measurements'
import { formatDecimal } from '@/shared/lib/format'
import { Card, CardHeader, EmptyState, ListRow } from '@/shared/ui'
import { getActivityLabel } from '../lib/progressEntries'

export function HistoryCard({ entries }: { entries: readonly Measurement[] }) {
  return (
    <Card wide>
      <CardHeader title="Historial de seguimiento" />
      {entries.length === 0 ? (
        <EmptyState>Todavía no hay registros. Añade el primero para comenzar tu historial.</EmptyState>
      ) : (
        <div className="foodlist">
          {entries.map((entry) => (
            <ListRow
              key={entry.id}
              icon="📅"
              title={`${entry.measuredAt} · ${formatDecimal(entry.weightKg)} kg`}
              subtitle={getActivityLabel(entry.activityLevel)}
            />
          ))}
        </div>
      )}
    </Card>
  )
}
