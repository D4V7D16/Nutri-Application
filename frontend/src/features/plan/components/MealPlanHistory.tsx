import { useState } from 'react'
import type { MealPlan, MealType } from '../types'

interface MealPlanHistoryProps {
  plans: MealPlan[]
}

const mealLabels: Record<MealType, string> = {
  breakfast: 'Desayuno',
  lunch: 'Almuerzo',
  snack: 'Merienda',
  dinner: 'Cena',
}

export function MealPlanHistory({ plans }: MealPlanHistoryProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)

  if (plans.length === 0) {
    return (
      <section>
        <h2>Historial de planes</h2>
        <p>Aún no tienes planes anteriores.</p>
      </section>
    )
  }

  return (
    <section>
      <h2>Historial de planes</h2>
      <p>Consulta tus planes semanales anteriores.</p>

      {plans.map((plan) => {
        const isSelected = selectedPlanId === plan.id

        return (
          <article key={plan.id}>
            <h3>
              Plan del {plan.startDate} al {plan.endDate}
            </h3>

            <p>
              Generado: {new Date(plan.createdAt).toLocaleDateString()}
            </p>

            <p>{plan.items.length} comidas registradas</p>

            <button
              type="button"
              onClick={() =>
                setSelectedPlanId(isSelected ? null : plan.id)
              }
            >
              {isSelected ? 'Ocultar plan' : 'Ver plan'}
            </button>

            {isSelected && (
              <div>
                {Array.from({ length: 7 }, (_, index) => {
                  const dayNumber = index + 1
                  const dayMeals = plan.items.filter(
                    (item) => item.dayNumber === dayNumber
                  )

                  return (
                    <div key={dayNumber}>
                      <h4>Día {dayNumber}</h4>

                      {dayMeals.length === 0 ? (
                        <p>No hay comidas registradas.</p>
                      ) : (
                        dayMeals.map((meal) => (
                          <div key={meal.id}>
                            <p>
                              <strong>
                                {mealLabels[meal.mealType]}:
                              </strong>{' '}
                              {meal.description}
                            </p>
                            <p>
                              Calorías estimadas: {meal.estimatedKcal} kcal
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </article>
        )
      })}
    </section>
  )
}
