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

export function PlanPage() {
  const user = useRequiredUser()
  const daily = useDailyPlan(user.id)
  const pantry = usePantry()
  const navigate = useNavigate()

  return (
    <section>
      <PageHeader
        eyebrow="Tu bienestar, a tu ritmo"
        title={`¡Hola, ${user.name}! ✨`}
        subtitle={formatLongDate(new Date())}
        aside={<Pill>🔥 Día {dayNumberSince(user.createdAt)}</Pill>}
      />
      <ProfessionalSupportBanner />
      <div className="grid">
        <CaloriesCard summary={daily.summary} />
        <TodaySummaryCard summary={daily.summary} pantryCount={pantry.query.data ? pantry.items.length : null} />
        <MealListCard
          daily={daily}
          onOpenPantry={() => void navigate(ROUTES.pantry)}
          onOpenProgress={() => void navigate(ROUTES.progress)}
        />
        <MovementCard done={daily.activityDone} onToggle={daily.toggleActivityDone} />
      </div>
    </section>
  )
}
