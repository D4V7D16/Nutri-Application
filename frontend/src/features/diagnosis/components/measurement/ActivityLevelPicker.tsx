import { ACTIVITY_LEVEL_OPTIONS, type ActivityLevel } from '@/features/measurements'
import { ChoiceCard } from '@/shared/ui'

interface ActivityLevelPickerProps {
  value: ActivityLevel | ''
  onChange: (value: ActivityLevel) => void
}

export function ActivityLevelPicker({ value, onChange }: ActivityLevelPickerProps) {
  return (
    <div role="radiogroup" aria-label="Nivel de actividad física">
      {ACTIVITY_LEVEL_OPTIONS.map((option) => (
        <ChoiceCard
          key={option.value}
          type="radio"
          name="activityLevel"
          value={option.value}
          checked={option.value === value}
          highlighted={option.value === value}
          title={option.label}
          description={option.description}
          onChange={() => onChange(option.value)}
        />
      ))}
    </div>
  )
}
