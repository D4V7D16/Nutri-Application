import { useState } from 'react'
import { APP_LOCALE } from '@/shared/config/app'
import { formatDateRange } from '@/shared/lib/format'
import { Button, Card, CardHeader, EmptyState, ListRow } from '@/shared/ui'
import { groupPlanByDay } from '../lib/planDays'
import type { MealPlan } from '../types'
import { GenerationModeTag } from './GenerationMode'
import { WeeklyDayCard } from './WeeklyDayCard'

function formatCreatedAt(timestamp: string): string {
  return new Date(timestamp).toLocaleDateString(APP_LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })
}

// Previous plans in read-only mode; one at a time can be expanded to see its days.
export function MealPlanHistory({ plans }: { plans: readonly MealPlan[] }) {
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)

  return (
    <Card wide>
      <CardHeader title="Historial de planes" />
      {plans.length === 0 ? (
        <EmptyState>Aún no tienes planes anteriores.</EmptyState>
      ) : (
        <>
          <p className="muted">Consulta tus planes semanales anteriores. Están en modo de solo lectura.</p>
          <div className="foodlist">
            {plans.map((plan) => {
              const isSelected = selectedPlanId === plan.id
              return (
                <div key={plan.id}>
                  <ListRow
                    icon="🗓️"
                    title={formatDateRange(plan.startDate, plan.endDate)}
                    subtitle={`Generado el ${formatCreatedAt(plan.createdAt)} · ${plan.items.length} comidas · ${plan.dailyKcalTarget} kcal/día`}
                    meta={<GenerationModeTag mode={plan.generationMode} />}
                  >
                    <Button
                      variant="secondary"
                      compact
                      aria-expanded={isSelected}
                      onClick={() => setSelectedPlanId(isSelected ? null : plan.id)}
                    >
                      {isSelected ? 'Ocultar plan' : 'Ver plan'}
                    </Button>
                  </ListRow>
                  {isSelected && (
                    <div className="weekly-days">
                      {groupPlanByDay(plan).map((day) => (
                        <WeeklyDayCard key={day.dayNumber} day={day} />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </Card>
  )
}
