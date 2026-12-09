import { Button, Modal } from '@/shared/ui'
import { WEEKLY_PLAN_MESSAGES } from '../constants'

interface ReplacePlanModalProps {
  onConfirm: () => void
  onCancel: () => void
}

export function ReplacePlanModal({ onConfirm, onCancel }: ReplacePlanModalProps) {
  return (
    <Modal title={WEEKLY_PLAN_MESSAGES.replaceTitle} description={WEEKLY_PLAN_MESSAGES.replaceDescription} onClose={onCancel}>
      <div className="btnrow">
        <Button onClick={onConfirm}>Generar nuevo plan</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </Modal>
  )
}
