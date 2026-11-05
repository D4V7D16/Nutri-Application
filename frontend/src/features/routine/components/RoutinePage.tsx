import { useRequiredUser } from '@/features/auth'
import { Button, PageHeader, Pill } from '@/shared/ui'
import { useRoutine } from '../hooks/useRoutine'
import { DayRoutineCard } from './DayRoutineCard'

export function RoutinePage() {
  const user = useRequiredUser()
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
        Esta informacion es orientativa y no reemplaza la valoracion de un profesional de la salud.
      </div>

      {status === 'loading' && (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p>Generando tu rutina personalizada...</p>
        </div>
      )}

      {status === 'error' && (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p>No se pudo generar la rutina. Intenta de nuevo.</p>
        </div>
      )}

      {status === 'ready' && routine === null && (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ marginBottom: '1rem' }}>Aun no tienes una rutina generada.</p>
          <Button fullWidth onClick={generate}>Generar rutina</Button>
        </div>
      )}

      {status === 'ready' && routine !== null && (
        <>
          <div className="grid">
            {routine.days.map((day) => (
              <DayRoutineCard key={day.dayNumber} day={day} />
            ))}
          </div>
          <div style={{ marginTop: '1rem' }}>
            <Button variant="secondary" fullWidth onClick={generate}>Regenerar rutina</Button>
          </div>
        </>
      )}
    </section>
  )
}
