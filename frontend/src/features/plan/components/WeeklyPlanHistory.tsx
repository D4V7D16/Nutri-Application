import { cx } from '@/shared/lib/classNames'
import { formatPlanDate } from '../lib/planHistory'
import type { MealPlan } from '../types'

interface WeeklyPlanHistoryProps {
  history: readonly MealPlan[]
  currentId: string | null
  selectedId: string | null
  onSelect: (planId: string) => void
}

export function WeeklyPlanHistory({ history, currentId, selectedId, onSelect }: WeeklyPlanHistoryProps) {
  return (
    <div className="plan-history">
      <strong>Planes guardados</strong>
      {history.length === 0 ? (
        <p className="muted">Todavía no hay planes guardados.</p>
      ) : (
        <div className="history-list">
          {history.map((plan) => (
            <button
              key={plan.id}
              type="button"
              className={cx('history-chip', selectedId === plan.id && 'active')}
              aria-pressed={selectedId === plan.id}
              onClick={() => onSelect(plan.id)}
            >
              {formatPlanDate(plan.startDate)} · {plan.id === currentId ? 'Vigente' : 'Anterior'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
