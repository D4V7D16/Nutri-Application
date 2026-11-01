import { ChoiceCard } from '@/shared/ui'
import { GOAL_OPTIONS } from '../../constants'
import type { GoalType } from '../../types'

interface GoalTypePickerProps {
  value: GoalType | ''
  onChange: (value: GoalType) => void
}

export function GoalTypePicker({ value, onChange }: GoalTypePickerProps) {
  return (
    <div role="radiogroup" aria-label="Objetivo principal">
      {GOAL_OPTIONS.map((option) => (
        <ChoiceCard
          key={option.value}
          type="radio"
          name="goalType"
          value={option.value}
          checked={option.value === value}
          highlighted={option.value === value}
          title={option.title}
          description={option.description}
          onChange={() => onChange(option.value)}
        />
      ))}
    </div>
  )
}
