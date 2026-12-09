import { MEAL_TYPE_ICONS, MEAL_TYPE_LABELS } from '../constants'
import { formatDayLabel } from '../lib/planDays'
import type { PlanDay } from '../types'

export function WeeklyDayCard({ day }: { day: PlanDay }) {
  return (
    <article className="weekly-day">
      <div className="split">
        <h4>{formatDayLabel(day.date)}</h4>
        <span className="small muted">Día {day.dayNumber}</span>
      </div>
      {day.meals.map((meal) => (
        <div className="weekly-meal" key={meal.id}>
          <span className="weekly-meal-icon">{MEAL_TYPE_ICONS[meal.mealType]}</span>
          <div>
            <strong>{MEAL_TYPE_LABELS[meal.mealType]}</strong>
            <p>{meal.description}</p>
          </div>
          <span className="kcal">{meal.estimatedKcal} kcal</span>
        </div>
      ))}
    </article>
  )
}
