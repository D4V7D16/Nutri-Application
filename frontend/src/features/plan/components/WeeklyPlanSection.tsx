import type { User } from '@/features/auth'
import { Button, Card, CardHeader, Pill } from '@/shared/ui'
import { useWeeklyPlan } from '../hooks/useWeeklyPlan'
import { WeeklyPlanHistory } from './WeeklyPlanHistory'
import { WeeklyPlanView } from './WeeklyPlanView'

function statusLabel(hasSelection: boolean, isCurrent: boolean): string {
  if (!hasSelection) return 'Sin seleccionar'
  return isCurrent ? 'Vigente' : 'Solo lectura'
}

function generateLabel(isGenerating: boolean, hasCurrent: boolean): string {
  if (isGenerating) return 'Generando…'
  return hasCurrent ? 'Generar nuevo plan' : 'Generar mi plan semanal'
}

export function WeeklyPlanSection({ user }: { user: User }) {
  const weekly = useWeeklyPlan(user)

  return (
    <Card wide>
      <CardHeader
        title="Plan de alimentación semanal"
        aside={<Pill>{statusLabel(weekly.selected !== null, weekly.isSelectedCurrent)}</Pill>}
      />
      <p className="muted">
        Genera un menú de 7 días según tu objetivo, tus mediciones, las restricciones registradas y los alimentos de tu despensa.
      </p>
      <div className="btnrow plan-actions">
        <Button onClick={() => void weekly.generatePlan()} disabled={weekly.isGenerating}>
          {generateLabel(weekly.isGenerating, weekly.current !== null)}
        </Button>
        {weekly.current && (
          <Button variant="secondary" onClick={weekly.showCurrentPlan}>
            Ver plan vigente
          </Button>
        )}
      </div>
      {weekly.feedback.error && (
        <p className="form-error" role="alert">
          {weekly.feedback.error}
        </p>
      )}
      {weekly.feedback.notice && (
        <p className="form-success" role="status">
          {weekly.feedback.notice}
        </p>
      )}
      <p className="notice">
        Aviso: este menú es una simulación con fines demostrativos. Las calorías son estimadas y la información es
        orientativa; no sustituye la valoración de un profesional de nutrición. Revisa siempre los ingredientes y las
        restricciones registradas.
      </p>
      <WeeklyPlanHistory
        history={weekly.history}
        currentId={weekly.current?.id ?? null}
        selectedId={weekly.selected?.id ?? null}
        onSelect={weekly.selectPlan}
      />
      {weekly.selected && <WeeklyPlanView plan={weekly.selected} days={weekly.days} isCurrent={weekly.isSelectedCurrent} />}
    </Card>
  )
}
