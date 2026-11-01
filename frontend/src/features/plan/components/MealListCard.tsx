import { Button, Card, CardHeader, EmptyState, Pill } from '@/shared/ui'
import { PLAN_MESSAGES } from '../constants'
import type { CalorieSummary, MealPlanStatus, PlannedMeal } from '../types'
import { MealRow } from './MealRow'

interface MealListCardProps {
  status: MealPlanStatus
  meals: readonly PlannedMeal[]
  summary: CalorieSummary
  onToggleMeal: (meal: PlannedMeal) => void
  onOpenPantry: () => void
  onOpenProgress: () => void
}

const STATUS_MESSAGES: Partial<Record<MealPlanStatus, string>> = {
  loading: PLAN_MESSAGES.generating,
  error: PLAN_MESSAGES.generationFailed,
}

export function MealListCard({ status, meals, summary, onToggleMeal, onOpenPantry, onOpenProgress }: MealListCardProps) {
  const statusMessage = STATUS_MESSAGES[status]

  return (
    <Card wide>
      <CardHeader title="Comidas asignadas" aside={<Pill>{`${summary.completedMeals} de ${summary.totalMeals} listas`}</Pill>} />
      {statusMessage && <EmptyState>{statusMessage}</EmptyState>}
      <div className="meal-list">
        {meals.map((meal) => (
          <MealRow key={meal.id} meal={meal} onToggle={onToggleMeal} />
        ))}
      </div>
      <div className="btnrow">
        <Button onClick={onOpenPantry}>＋ Revisar despensa</Button>
        <Button variant="secondary" onClick={onOpenProgress}>
          Ver mi progreso →
        </Button>
      </div>
    </Card>
  )
}
