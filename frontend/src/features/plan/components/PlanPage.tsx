import { useNavigate } from 'react-router'
import { useRequiredUser } from '@/features/auth'
import { usePantry } from '@/features/pantry'
import { ProfessionalSupportBanner } from '@/features/warnings'
import { ROUTES } from '@/shared/config/routes'
import { dayNumberSince } from '@/shared/lib/date'
import { formatLongDate } from '@/shared/lib/format'
import { PageHeader, Pill } from '@/shared/ui'
import { useDailyPlan } from '../hooks/useDailyPlan'
import { CaloriesCard } from './CaloriesCard'
import { MealListCard } from './MealListCard'
import { MovementCard } from './MovementCard'
import { TodaySummaryCard } from './TodaySummaryCard'
import { MealPlanHistory } from './MealPlanHistory'

export function PlanPage() {
  const user = useRequiredUser()
  const plan = useDailyPlan(user.id)
  const { items: pantryItems } = usePantry(user.id)
  const navigate = useNavigate()

  return (
    <section>
      <PageHeader
        eyebrow="Tu bienestar, a tu ritmo"
        title={`¡Hola, ${user.name}! ✨`}
        subtitle={formatLongDate(new Date())}
        aside={<Pill>🔥 Día {dayNumberSince(user.createdAt)}</Pill>}
      />
      <ProfessionalSupportBanner userId={user.id} />
      <div>
        <button
          type="button"
          onClick={() => void plan.generateNewPlan()}
          disabled={plan.isGenerating}
        >
          {plan.isGenerating ? 'Generando plan...' : 'Generar nuevo plan'}
        </button>
      </div>

      <MealPlanHistory plans={plan.history} />
      <div className="grid">
        <CaloriesCard summary={plan.summary} />
        <TodaySummaryCard summary={plan.summary} pantryCount={pantryItems.length} />
        <MealListCard
          status={plan.status}
          meals={plan.meals}
          summary={plan.summary}
          onToggleMeal={plan.toggleMealDone}
          onOpenPantry={() => void navigate(ROUTES.pantry)}
          onOpenProgress={() => void navigate(ROUTES.progress)}
        />
        <MovementCard done={plan.activityDone} onToggle={plan.toggleActivityDone} />
      </div>
    </section>
  )
}
