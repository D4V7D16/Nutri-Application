import { QueryFallback } from '@/shared/api'
import { Button, Card, CardHeader, EmptyState } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, STEP_BUTTON_LABELS } from '../../constants'
import { useConditionsStep } from '../../hooks/useConditionsStep'
import type { SetupMode } from '../../types'
import { ConditionCard } from './ConditionCard'
import { ConditionForm } from './ConditionForm'

interface ConditionsTabProps {
  mode: SetupMode
  onStepSaved: () => void
}

type ConditionsStep = ReturnType<typeof useConditionsStep>

function ConditionsList({ step }: { step: ConditionsStep }) {
  if (step.query.data === undefined) {
    return <QueryFallback queries={[step.query]} loadingLabel={DIAGNOSIS_MESSAGES.loadingConditions} />
  }
  if (!step.hasConditions) return <EmptyState>Aún no registras condiciones de salud.</EmptyState>
  return (
    <div className="foodlist">
      {step.conditions.map((condition) => (
        <ConditionCard
          key={condition.id}
          condition={condition}
          disabled={step.isUpdating}
          onEdit={step.editor.openEdit}
          onDelete={step.removeCondition}
        />
      ))}
    </div>
  )
}

export function ConditionsTab({ mode, onStepSaved }: ConditionsTabProps) {
  const step = useConditionsStep(onStepSaved)
  const isLoaded = step.query.data !== undefined

  return (
    <Card>
      <CardHeader
        title="♧ Condiciones de salud"
        aside={
          <Button disabled={!isLoaded} onClick={step.editor.openNew}>
            ＋ Agregar condición
          </Button>
        }
      />
      <p className="muted small">
        Registra alergias, intolerancias, condiciones médicas, restricciones o limitaciones para que tus planes las tengan en cuenta.
      </p>
      {step.editor.isOpen && <ConditionForm editor={step.editor} />}
      <ConditionsList step={step} />
      <label className="remember-row">
        <input
          type="checkbox"
          checked={step.noConditionsChecked}
          disabled={!isLoaded || step.hasConditions || step.isUpdating}
          onChange={(event) => step.setNoConditionsDeclared(event.target.checked)}
        />{' '}
        No tengo ninguna condición para registrar
      </label>
      {mode === 'first-run' && (
        <Button variant="light" fullWidth disabled={!isLoaded || step.isUpdating || step.editor.isSaving} onClick={step.continueStep}>
          {STEP_BUTTON_LABELS['first-run']}
        </Button>
      )}
    </Card>
  )
}
