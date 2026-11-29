import { useRequiredUser } from '@/features/auth'
import { useSetupStatus } from '@/features/diagnosis'
import { Button, Card, EmptyState, PageHeader, Pill } from '@/shared/ui'
import { useRoutine } from '../hooks/useRoutine'
import { DayRoutineCard } from './DayRoutineCard'
import { RoutinePrerequisitesCard } from './RoutinePrerequisitesCard'

export function RoutinePage() {
  const user = useRequiredUser()
  const setupStatus = useSetupStatus()
  const { routine, status, generate } = useRoutine(user.id)

  return (
    <section>
      <PageHeader
        eyebrow="HU-13 · HU-14"
        title="Rutina de ejercicio"
        subtitle="Tu plan de actividad física semanal generado con IA."
        aside={<Pill>Semana activa</Pill>}
      />

      <div className="notice" role="note">
        Esta información es orientativa y no reemplaza la valoración de un profesional de la salud.
      </div>

      {/* Prerrequisitos: condiciones de salud, medición y objetivo activo */}
      {!setupStatus.isComplete && <RoutinePrerequisitesCard status={setupStatus} />}

      {setupStatus.isComplete && status === 'loading' && (
        <Card>
          <EmptyState>Generando tu rutina personalizada...</EmptyState>
        </Card>
      )}

      {setupStatus.isComplete && status === 'error' && (
        <Card>
          <EmptyState>No se pudo generar la rutina. Intenta de nuevo.</EmptyState>
        </Card>
      )}

      {setupStatus.isComplete && status === 'ready' && routine === null && (
        <Card>
          <p style={{ marginBottom: '1rem' }}>
            Aún no tienes una rutina generada. La IA tomará en cuenta tu nivel de actividad, objetivo y condiciones de salud.
          </p>
          <Button fullWidth onClick={generate}>
            Generar rutina
          </Button>
        </Card>
      )}

      {setupStatus.isComplete && status === 'ready' && routine !== null && (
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
