import { useRequiredUser } from '@/features/auth'
import { getActiveGoal } from '@/features/diagnosis'
import { dayNumberSince } from '@/shared/lib/date'
import { PageHeader, Pill, useToast } from '@/shared/ui'
import { PROGRESS_MESSAGES } from '../constants'
import { useProgress } from '../hooks/useProgress'
import type { ProgressEntryInput } from '../types'
import { HistoryCard } from './HistoryCard'
import { NewEntryCard } from './NewEntryCard'
import { ProgressSummaryCard } from './ProgressSummaryCard'
import { WeightChartCard } from './WeightChartCard'

export function ProgressPage() {
  const user = useRequiredUser()
  const { entries, currentWeightKg, latestHeightCm, latestActivityLevel, addEntry } = useProgress(user.id)
  const showToast = useToast()

  const activeGoal = getActiveGoal(user.id)
  const targetWeightKg = activeGoal?.targetWeightKg ?? null

  const handleSave = (input: ProgressEntryInput): boolean => {
    const result = addEntry(input)
    showToast(PROGRESS_MESSAGES[result])
    return result === 'saved'
  }

  return (
    <section>
      <PageHeader
        eyebrow="Seguimiento personal · HU-15 · HU-16"
        title="Mi progreso"
        subtitle="Registra como te sientes y observa tus avances a lo largo del tiempo."
        aside={<Pill>Seguimiento</Pill>}
      />
      <div className="grid">
        <ProgressSummaryCard currentWeightKg={currentWeightKg} entryCount={entries.length} planDay={dayNumberSince(user.createdAt)} />
        <NewEntryCard onSave={handleSave} defaultHeightCm={latestHeightCm} defaultActivityLevel={latestActivityLevel} />
        <WeightChartCard entries={entries} targetWeightKg={targetWeightKg} />
        <HistoryCard entries={entries} />
      </div>
    </section>
  )
}
