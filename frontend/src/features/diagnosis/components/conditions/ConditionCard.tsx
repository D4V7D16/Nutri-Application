import { Button, ListRow, Tag } from '@/shared/ui'
import { SEVERITY_OPTIONS, SEVERITY_TONES } from '../../constants'
import { describeCondition, getConditionTypeOption } from '../../lib/conditions'
import type { HealthCondition } from '../../types'

interface ConditionCardProps {
  condition: HealthCondition
  disabled: boolean
  onEdit: (condition: HealthCondition) => void
  onDelete: (condition: HealthCondition) => void
}

export function ConditionCard({ condition, disabled, onEdit, onDelete }: ConditionCardProps) {
  const typeOption = getConditionTypeOption(condition.type)
  const severityLabel = SEVERITY_OPTIONS.find((option) => option.value === condition.severity)?.label

  const tags = (
    <>
      <Tag>{typeOption.label}</Tag>
      {condition.severity && severityLabel && <Tag tone={SEVERITY_TONES[condition.severity]}>{severityLabel}</Tag>}
    </>
  )

  return (
    <ListRow icon={typeOption.icon} title={condition.description} subtitle={describeCondition(condition)} meta={tags}>
      <Button variant="secondary" compact disabled={disabled} aria-label={`Editar ${condition.description}`} onClick={() => onEdit(condition)}>
        ✎
      </Button>
      <Button variant="secondary" compact disabled={disabled} aria-label={`Eliminar ${condition.description}`} onClick={() => onDelete(condition)}>
        ×
      </Button>
    </ListRow>
  )
}
