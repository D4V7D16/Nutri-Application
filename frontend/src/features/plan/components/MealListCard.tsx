import { Link } from 'react-router'
import { QueryFallback } from '@/shared/api'
import { ROUTES } from '@/shared/config/routes'
import { Button, Card, CardHeader, EmptyState, Pill } from '@/shared/ui'
import { PLAN_MESSAGES } from '../constants'
import type { DailyPlanController } from '../hooks/useDailyPlan'
import { MealRow } from './MealRow'

interface MealListCardProps {
  daily: DailyPlanController
  onOpenPantry: () => void
  onOpenProgress: () => void
}

function TodayMeals({ daily }: { daily: DailyPlanController }) {
  if (daily.query.data === undefined) return <QueryFallback queries={[daily.query]} loadingLabel={PLAN_MESSAGES.loading} />
  if (!daily.plan) return <EmptyState>{PLAN_MESSAGES.noPlan}</EmptyState>
  if (daily.meals.length === 0) return <EmptyState>{PLAN_MESSAGES.noMealsToday}</EmptyState>

  return (
    <div className="meal-list">
      {daily.meals.map((meal) => (
        <MealRow key={meal.id} meal={meal} onToggle={daily.toggleMealDone} />
      ))}
    </div>
  )
}

export function MealListCard({ daily, onOpenPantry, onOpenProgress }: MealListCardProps) {
  const { summary } = daily

  return (
    <Card wide>
      <CardHeader title="Comidas asignadas" aside={<Pill>{`${summary.completedMeals} de ${summary.totalMeals} listas`}</Pill>} />
      <TodayMeals daily={daily} />
      <div className="btnrow">
        <Link className="btn" to={ROUTES.weeklyPlan}>
          Ver plan semanal →
        </Link>
        <Button variant="secondary" onClick={onOpenPantry}>
          ＋ Revisar despensa
        </Button>
        <Button variant="secondary" onClick={onOpenProgress}>
          Ver mi progreso →
        </Button>
      </div>
    </Card>
  )
}
