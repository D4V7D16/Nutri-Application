import { QueryFallback } from '@/shared/api'
import { HEALTH_DISCLAIMER } from '@/shared/config/app'
import { formatNumber } from '@/shared/lib/format'
import { Button, Card, PageHeader, Pill } from '@/shared/ui'
import { WEEKLY_PLAN_MESSAGES } from '../constants'
import { useWeeklyPlan, type WeeklyPlanController } from '../hooks/useWeeklyPlan'
import { groupPlanByDay } from '../lib/planDays'
import { GenerationStatus } from './GenerationStatus'
import { MealPlanHistory } from './MealPlanHistory'
import { PlanPrerequisitesCard } from './PlanPrerequisitesCard'
import { ReplacePlanModal } from './ReplacePlanModal'
import { WeeklyDayCard } from './WeeklyDayCard'
import { WeeklyPlanSummaryCard } from './WeeklyPlanSummaryCard'

function CurrentPlan({ weekly }: { weekly: WeeklyPlanController }) {
  const { query, current, isGenerating, requestGeneration } = weekly
  if (query.data === undefined) return <QueryFallback queries={[query]} loadingLabel={WEEKLY_PLAN_MESSAGES.loading} />

  if (current === null) {
    return (
      <Card>
        <p className="muted">{WEEKLY_PLAN_MESSAGES.empty}</p>
        <div className="btnrow">
          <Button fullWidth disabled={isGenerating} onClick={requestGeneration}>
            {isGenerating ? 'Generando…' : 'Generar mi plan semanal'}
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="grid">
      <WeeklyPlanSummaryCard plan={current} isGenerating={isGenerating} onRegenerate={requestGeneration} />
      <Card wide>
        <div className="weekly-days">
          {groupPlanByDay(current).map((day) => (
            <WeeklyDayCard key={day.dayNumber} day={day} />
          ))}
        </div>
      </Card>
    </div>
  )
}

export function WeeklyPlanPage() {
  const weekly = useWeeklyPlan()
  const { current, previous, query, isGenerating, isConfirmingReplace, feedback } = weekly

  return (
    <section>
      <PageHeader
        eyebrow="Alimentación · HU-11 y HU-12"
        title="Plan semanal"
        subtitle="Tu menú de 7 días según tu objetivo, tus mediciones, tus condiciones de salud y tu despensa."
        aside={<Pill>{current ? `${formatNumber(current.dailyKcalTarget)} kcal/día` : 'Sin plan vigente'}</Pill>}
      />
      <p className="notice routine-disclaimer" role="note">
        {HEALTH_DISCLAIMER}
      </p>
      <div className="routine-feedback">
        {isGenerating && <GenerationStatus />}
        {feedback.missing.length > 0 && <PlanPrerequisitesCard missing={feedback.missing} />}
        {feedback.error && (
          <p className="form-error" role="alert">
            {feedback.error}
          </p>
        )}
        {feedback.notice && (
          <p className="form-success" role="status">
            {feedback.notice}
          </p>
        )}
      </div>
      <CurrentPlan weekly={weekly} />
      {query.data !== undefined && (
        <div className="weekly-plan-wrap">
          <MealPlanHistory plans={previous} />
        </div>
      )}
      {isConfirmingReplace && <ReplacePlanModal onConfirm={weekly.confirmReplace} onCancel={weekly.cancelReplace} />}
    </section>
  )
}
