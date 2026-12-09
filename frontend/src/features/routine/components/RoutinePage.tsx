import { QueryFallback } from '@/shared/api'
import { HEALTH_DISCLAIMER } from '@/shared/config/app'
import { Button, Card, PageHeader, Pill } from '@/shared/ui'
import { ROUTINE_LEVEL_LABELS, ROUTINE_MESSAGES } from '../constants'
import { useRoutine } from '../hooks/useRoutine'
import { groupRoutineByDay } from '../lib/routineDays'
import { DayRoutineCard } from './DayRoutineCard'
import { GenerationStatus } from './GenerationStatus'
import { RoutinePrerequisitesCard } from './RoutinePrerequisitesCard'
import { RoutineSummaryCard } from './RoutineSummaryCard'

type RoutineController = ReturnType<typeof useRoutine>

function RoutineBody({ controller }: { controller: RoutineController }) {
  const { query, routine, isGenerating, generate } = controller
  if (query.data === undefined) return <QueryFallback queries={[query]} loadingLabel={ROUTINE_MESSAGES.loading} />

  if (routine === null) {
    return (
      <Card>
        <p className="muted">{ROUTINE_MESSAGES.empty}</p>
        <div className="btnrow">
          <Button fullWidth disabled={isGenerating} onClick={() => void generate()}>
            {isGenerating ? 'Generando…' : 'Generar rutina'}
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="grid">
      <RoutineSummaryCard routine={routine} isGenerating={isGenerating} onRegenerate={() => void generate()} />
      {groupRoutineByDay(routine).map((day) => (
        <DayRoutineCard key={day.dayNumber} day={day} />
      ))}
    </div>
  )
}

export function RoutinePage() {
  const controller = useRoutine()
  const { routine, isGenerating, feedback } = controller

  return (
    <section>
      <PageHeader
        eyebrow="Actividad física"
        title="Rutina de ejercicio"
        subtitle="Tu plan semanal de actividad física según tu nivel, tu objetivo y tus condiciones de salud."
        aside={<Pill>{routine ? ROUTINE_LEVEL_LABELS[routine.level] : 'Sin rutina activa'}</Pill>}
      />
      <p className="notice routine-disclaimer" role="note">
        {HEALTH_DISCLAIMER}
      </p>
      <div className="routine-feedback">
        {isGenerating && <GenerationStatus />}
        {feedback.missing.length > 0 && <RoutinePrerequisitesCard missing={feedback.missing} />}
        {feedback.error && (
          <p className="form-error" role="alert">
            {feedback.error}
          </p>
        )}
      </div>
      <RoutineBody controller={controller} />
    </section>
  )
}
