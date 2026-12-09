import { useMeasurements } from '@/features/measurements'
import { FieldError, QueryFallback } from '@/shared/api'
import { WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { addDays, todayIsoDate } from '@/shared/lib/date'
import { formatDecimal } from '@/shared/lib/format'
import { Button, Card, CardHeader, InputField } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, GOAL_ERROR_MESSAGES, STEP_BUTTON_LABELS } from '../../constants'
import { useGoalForm } from '../../hooks/useGoalForm'
import { useGoals } from '../../hooks/useGoals'
import { needsTargetWeight } from '../../lib/goals'
import type { Goal, SetupMode } from '../../types'
import { GoalHistory } from './GoalHistory'
import { GoalTypePicker } from './GoalTypePicker'
import { ReplaceGoalModal } from './ReplaceGoalModal'

interface GoalTabProps {
  mode: SetupMode
  onStepSaved: () => void
  onGoToMeasurement: () => void
}

interface GoalPanelProps extends GoalTabProps {
  active: Goal | null
  history: readonly Goal[]
  currentWeightKg: number | null
}

function GoalPanel({ active, history, currentWeightKg, mode, onStepSaved, onGoToMeasurement }: GoalPanelProps) {
  const goal = useGoalForm(active, currentWeightKg, onStepSaved)
  const hasMeasurement = currentWeightKg !== null

  return (
    <div className="grid">
      <Card>
        <CardHeader title="⚑ Objetivo principal" />
        {!hasMeasurement && (
          <div className="notice">
            {GOAL_ERROR_MESSAGES.missing_measurement}.{' '}
            <button type="button" className="text-link" onClick={onGoToMeasurement}>
              Ir a Medición base
            </button>
          </div>
        )}
        <GoalTypePicker value={goal.form.type} onChange={(value) => goal.setField('type', value)} />
        <FieldError message={goal.fieldErrors.type} />
        {needsTargetWeight(goal.form.type) && (
          <>
            <InputField
              id="targetWeight"
              label="Peso objetivo"
              hint={currentWeightKg === null ? 'kg' : `Actual: ${formatDecimal(currentWeightKg)} kg`}
              type="number"
              inputMode="decimal"
              min={WEIGHT_RANGE_KG.min}
              max={WEIGHT_RANGE_KG.max}
              step=".1"
              placeholder="Ej. 65"
              value={goal.form.targetWeightKg}
              onValueChange={(value) => goal.setField('targetWeightKg', value)}
            />
            <FieldError message={goal.fieldErrors.targetWeightKg} />
          </>
        )}
        <InputField
          id="targetDate"
          label="Fecha objetivo"
          hint="Opcional"
          type="date"
          min={addDays(todayIsoDate(), 1)}
          value={goal.form.targetDate}
          onValueChange={(value) => goal.setField('targetDate', value)}
        />
        <FieldError message={goal.fieldErrors.targetDate} />
        <Button variant="light" fullWidth disabled={!hasMeasurement || goal.isSaving} onClick={goal.submit}>
          {goal.isSaving ? DIAGNOSIS_MESSAGES.saving : STEP_BUTTON_LABELS[mode]}
        </Button>
      </Card>
      <GoalHistory active={active} history={history} />
      {goal.isReplacing && active && (
        <ReplaceGoalModal
          previous={active}
          isSaving={goal.isSaving}
          onResolve={goal.resolveReplacement}
          onCancel={goal.cancelReplacement}
        />
      )}
    </div>
  )
}

// The form is mounted only after goals and measurements load, so it can prefill with the active goal.
export function GoalTab(props: GoalTabProps) {
  const goals = useGoals()
  const measurements = useMeasurements()
  if (goals.query.data === undefined || measurements.query.data === undefined) {
    return <QueryFallback queries={[goals.query, measurements.query]} loadingLabel={DIAGNOSIS_MESSAGES.loadingGoals} />
  }
  return (
    <GoalPanel {...props} active={goals.active} history={goals.history} currentWeightKg={measurements.latest?.weightKg ?? null} />
  )
}
