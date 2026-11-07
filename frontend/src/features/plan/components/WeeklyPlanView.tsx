import { formatPlanDate } from '../lib/planHistory'
import type { MealPlan, PlanDay } from '../types'
import { WeeklyDayCard } from './WeeklyDayCard'

interface WeeklyPlanViewProps {
  plan: MealPlan
  days: readonly PlanDay[]
  isCurrent: boolean
}

export function WeeklyPlanView({ plan, days, isCurrent }: WeeklyPlanViewProps) {
  return (
    <>
      <div className="weekly-plan-heading">
        <h3>{isCurrent ? 'Tu plan vigente' : 'Plan anterior'}</h3>
        <span className="muted">
          {formatPlanDate(plan.startDate)} – {formatPlanDate(plan.endDate)}
        </span>
      </div>
      {!isCurrent && <p className="muted">Este plan está en modo de solo lectura.</p>}
      <div className="weekly-days">
        {days.map((day) => (
          <WeeklyDayCard key={day.dayNumber} day={day} />
        ))}
      </div>
    </>
  )
}
