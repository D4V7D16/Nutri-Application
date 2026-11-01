import { Button, Card, CardHeader, EmptyState } from '@/shared/ui'
import { STEP_BUTTON_LABELS } from '../../constants'
import { useConditionsStep } from '../../hooks/useConditionsStep'
import type { SetupMode } from '../../types'
import { ConditionCard } from './ConditionCard'
import { ConditionForm } from './ConditionForm'

interface ConditionsTabProps {
  userId: string
  mode: SetupMode
  onStepSaved: () => void
}

export function ConditionsTab({ userId, mode, onStepSaved }: ConditionsTabProps) {
  const step = useConditionsStep(userId, onStepSaved)

  return (
    <Card>
      <CardHeader title="♧ Condiciones de salud" aside={<Button onClick={step.editor.openNew}>＋ Agregar condición</Button>} />
      <p className="muted small">
        Registra alergias, intolerancias, condiciones médicas, restricciones o limitaciones para que tus planes las tengan en cuenta.
      </p>
      {step.editor.isOpen && <ConditionForm editor={step.editor} />}
      {step.hasConditions ? (
        <div className="foodlist">
          {step.conditions.map((condition) => (
            <ConditionCard key={condition.id} condition={condition} onEdit={step.editor.openEdit} onDelete={step.removeCondition} />
          ))}
        </div>
      ) : (
        <EmptyState>Aún no registras condiciones de salud.</EmptyState>
      )}
      <label className="remember-row">
        <input
          type="checkbox"
          checked={step.noConditionsChecked}
          disabled={step.hasConditions}
          onChange={(event) => step.setNoConditionsDeclared(event.target.checked)}
        />{' '}
        No tengo ninguna condición para registrar
      </label>
      {mode === 'first-run' && (
        <Button variant="light" fullWidth onClick={step.continueStep}>
          {STEP_BUTTON_LABELS['first-run']}
        </Button>
      )}
    </Card>
  )
}
