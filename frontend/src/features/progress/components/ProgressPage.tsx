import { useRequiredUser } from '@/features/auth'
import { dayNumberSince } from '@/shared/lib/date'
import { PageHeader, Pill, useToast } from '@/shared/ui'
import { PROGRESS_MESSAGES } from '../constants'
import { useProgress } from '../hooks/useProgress'
import type { ProgressEntryInput } from '../types'
import { HistoryCard } from './HistoryCard'
import { NewEntryCard } from './NewEntryCard'
import { ProgressSummaryCard } from './ProgressSummaryCard'

export function ProgressPage() {
  const user = useRequiredUser()
  const { entries, currentWeightKg, addEntry } = useProgress(user.id)
  const showToast = useToast()

  const handleSave = (input: ProgressEntryInput): boolean => {
    const result = addEntry(input)
    showToast(PROGRESS_MESSAGES[result])
    return result === 'saved'
  }

  return (
    <section>
      <PageHeader
        eyebrow="Seguimiento personal · HU-05"
        title="Mi progreso"
        subtitle="Registra cómo te sientes y observa tus avances a lo largo del tiempo."
        aside={<Pill>Seguimiento</Pill>}
      />
      <div className="grid">
        <ProgressSummaryCard currentWeightKg={currentWeightKg} entryCount={entries.length} planDay={dayNumberSince(user.createdAt)} />
        <NewEntryCard onSave={handleSave} />
        <HistoryCard entries={entries} />
      </div>
    </section>
  )
}
