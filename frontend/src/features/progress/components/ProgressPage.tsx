import { useRequiredUser } from '@/features/auth'
import { useGoals } from '@/features/diagnosis'
import { QueryFallback } from '@/shared/api'
import { dayNumberSince } from '@/shared/lib/date'
import { PageHeader, Pill } from '@/shared/ui'
import { PROGRESS_MESSAGES } from '../constants'
import { useProgress } from '../hooks/useProgress'
import { HistoryCard } from './HistoryCard'
import { NewEntryCard } from './NewEntryCard'
import { ProgressSummaryCard } from './ProgressSummaryCard'
import { WeightChartCard } from './WeightChartCard'

function ProgressContent() {
  const user = useRequiredUser()
  const progress = useProgress()
  const { active } = useGoals()

  if (progress.query.data === undefined) return <QueryFallback queries={[progress.query]} loadingLabel={PROGRESS_MESSAGES.loading} />

  return (
    <div className="grid">
      <ProgressSummaryCard
        currentWeightKg={progress.latest?.weightKg ?? null}
        entryCount={progress.entries.length}
        planDay={dayNumberSince(user.createdAt)}
      />
      <NewEntryCard
        defaultHeightCm={progress.latest?.heightCm ?? null}
        defaultActivityLevel={progress.latest?.activityLevel ?? null}
        isSaving={progress.isSaving}
        fieldErrors={progress.fieldErrors}
        onSave={progress.addEntry}
      />
      <WeightChartCard entries={progress.entries} targetWeightKg={active?.targetWeightKg ?? null} />
      <HistoryCard entries={progress.entries} />
    </div>
  )
}

export function ProgressPage() {
  return (
    <section>
      <PageHeader
        eyebrow="Seguimiento personal · HU-15 · HU-16"
        title="Mi progreso"
        subtitle="Registra tu peso y tu nivel de actividad, y observa tus avances a lo largo del tiempo."
        aside={<Pill>Seguimiento</Pill>}
      />
      <ProgressContent />
    </section>
  )
}
