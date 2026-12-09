import { Button, Modal } from '@/shared/ui'
import { getGoalTitle } from '../../lib/goals'
import type { Goal, GoalOutcome } from '../../types'

interface ReplaceGoalModalProps {
  previous: Goal
  isSaving: boolean
  onResolve: (outcome: GoalOutcome) => void
  onCancel: () => void
}

export function ReplaceGoalModal({ previous, isSaving, onResolve, onCancel }: ReplaceGoalModalProps) {
  return (
    <Modal
      title="¿Qué pasó con tu objetivo anterior?"
      description={`Solo puedes tener un objetivo activo. Cuéntanos cómo terminó «${getGoalTitle(previous.type)}» para guardarlo en tu historial.`}
      onClose={onCancel}
    >
      <div className="btnrow">
        <Button disabled={isSaving} onClick={() => onResolve('achieved')}>
          Lo cumplí
        </Button>
        <Button variant="secondary" disabled={isSaving} onClick={() => onResolve('abandoned')}>
          Lo dejé
        </Button>
        <Button variant="secondary" disabled={isSaving} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </Modal>
  )
}
