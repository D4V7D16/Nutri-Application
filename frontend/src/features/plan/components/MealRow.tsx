import { ListRow } from '@/shared/ui'
import { MEAL_TYPE_ICONS, MEAL_TYPE_LABELS } from '../constants'
import type { PlannedMeal } from '../types'

interface MealRowProps {
  meal: PlannedMeal
  onToggle: (meal: PlannedMeal) => void
}

export function MealRow({ meal, onToggle }: MealRowProps) {
  return (
    <ListRow
      kind="meal"
      className={meal.done ? 'done' : undefined}
      icon={MEAL_TYPE_ICONS[meal.mealType]}
      eyebrow={MEAL_TYPE_LABELS[meal.mealType]}
      title={meal.description}
      subtitle={`${meal.estimatedKcal} kcal`}
    >
      <button
        type="button"
        className="check"
        aria-label={meal.done ? 'Marcar pendiente' : 'Marcar como comida realizada'}
        aria-pressed={meal.done}
        onClick={() => onToggle(meal)}
      >
        {meal.done ? '✓' : '○'}
      </button>
    </ListRow>
  )
}
