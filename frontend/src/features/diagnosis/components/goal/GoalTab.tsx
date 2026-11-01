import { WEIGHT_RANGE_KG } from '@/shared/config/measurementRanges'
import { addDays, todayIsoDate } from '@/shared/lib/date'
import { formatDecimal } from '@/shared/lib/format'
import { Button, Card, CardHeader, InputField } from '@/shared/ui'
import { GOAL_ERROR_MESSAGES, STEP_BUTTON_LABELS } from '../../constants'
import { useGoalForm } from '../../hooks/useGoalForm'
import { needsTargetWeight } from '../../lib/goals'
import type { SetupMode } from '../../types'
import { GoalHistory } from './GoalHistory'
import { GoalTypePicker } from './GoalTypePicker'
import { ReplaceGoalModal } from './ReplaceGoalModal'

interface GoalTabProps {
  userId: string
  mode: SetupMode
  onStepSaved: () => void
  onGoToMeasurement: () => void
}

export function GoalTab({ userId, mode, onStepSaved, onGoToMeasurement }: GoalTabProps) {
  const goal = useGoalForm(userId, onStepSaved)
  const hasMeasurement = goal.currentWeightKg !== null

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
        {needsTargetWeight(goal.form.type) && (
          <InputField
            id="targetWeight"
            label="Peso objetivo"
            hint={goal.currentWeightKg === null ? 'kg' : `Actual: ${formatDecimal(goal.currentWeightKg)} kg`}
            type="number"
            inputMode="decimal"
            min={WEIGHT_RANGE_KG.min}
            max={WEIGHT_RANGE_KG.max}
            step=".1"
            placeholder="Ej. 65"
            value={goal.form.targetWeightKg}
            onValueChange={(value) => goal.setField('targetWeightKg', value)}
          />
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
        <Button variant="light" fullWidth disabled={!hasMeasurement} onClick={goal.submit}>
          {STEP_BUTTON_LABELS[mode]}
        </Button>
      </Card>
      <GoalHistory active={goal.active} history={goal.history} />
      {goal.isReplacing && goal.active && (
        <ReplaceGoalModal previous={goal.active} onResolve={goal.resolveReplacement} onCancel={goal.cancelReplacement} />
      )}
    </div>
  )
}
