import { useRequiredUser } from '@/features/auth'
import { getMissingPlanPrerequisites } from '@/features/plan'
import { Button, Card, EmptyState, PageHeader, Pill } from '@/shared/ui'
import { ROUTINE_LEVEL_LABELS } from '../constants'
import { useRoutine } from '../hooks/useRoutine'
import { DayRoutineCard } from './DayRoutineCard'
import { RoutinePrerequisitesCard } from './RoutinePrerequisitesCard'

export function RoutinePage() {
  const user = useRequiredUser()
  const missing = getMissingPlanPrerequisites(user)
  const isReady = missing.length === 0
  const { routine, status, generate } = useRoutine(user.id)

  return (
    <section>
      <PageHeader
        eyebrow="HU-13 · HU-14"
        title="Rutina de ejercicio"
        subtitle="Tu plan de actividad física semanal generado con IA."
        aside={<Pill>{routine ? ROUTINE_LEVEL_LABELS[routine.level] : 'Semana activa'}</Pill>}
      />

      <div className="notice" role="note">
        Esta información es orientativa y no reemplaza la valoración de un profesional de la salud.
      </div>

      {!isReady && <RoutinePrerequisitesCard missing={missing} />}

      {isReady && status === 'loading' && (
        <Card>
          <EmptyState>Generando tu rutina personalizada...</EmptyState>
        </Card>
      )}

      {isReady && status === 'error' && (
        <Card>
          <EmptyState>No se pudo generar la rutina. Intenta de nuevo.</EmptyState>
        </Card>
      )}

      {isReady && status === 'ready' && routine === null && (
        <Card>
          <p style={{ marginBottom: '1rem' }}>
            Aún no tienes una rutina generada. La IA tomará en cuenta tu nivel de actividad, objetivo y condiciones de salud.
          </p>
          <Button fullWidth onClick={generate}>
            Generar rutina
          </Button>
        </Card>
      )}

      {isReady && status === 'ready' && routine !== null && (
        <>
          <div className="grid">
            {routine.days.map((day) => (
              <DayRoutineCard key={day.dayNumber} day={day} />
            ))}
          </div>
          <div style={{ marginTop: '1rem' }}>
            <Button variant="secondary" fullWidth onClick={generate}>
              Regenerar rutina
            </Button>
          </div>
        </>
      )}
    </section>
  )
}
