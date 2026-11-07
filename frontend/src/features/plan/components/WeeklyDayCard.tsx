import { MEAL_TYPE_LABELS } from '../constants'
import type { PlanDay } from '../types'

export function WeeklyDayCard({ day }: { day: PlanDay }) {
  return (
    <article className="weekly-day">
      <h4>Día {day.dayNumber}</h4>
      {day.meals.map((meal) => (
        <div className="weekly-meal" key={meal.id}>
          <span className="weekly-meal-icon">{meal.icon}</span>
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
