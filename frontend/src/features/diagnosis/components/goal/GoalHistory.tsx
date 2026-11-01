import { Card, CardHeader, EmptyState, ListRow, Tag } from '@/shared/ui'
import { GOAL_STATUS_LABELS } from '../../constants'
import { describeGoal, getGoalTitle } from '../../lib/goals'
import type { Goal } from '../../types'

interface GoalHistoryProps {
  active: Goal | null
  history: readonly Goal[]
}

function GoalRow({ goal }: { goal: Goal }) {
  return (
    <ListRow
      icon="⚑"
      title={getGoalTitle(goal.type)}
      subtitle={describeGoal(goal)}
      meta={<Tag tone={goal.status === 'active' ? 'warn' : 'neutral'}>{GOAL_STATUS_LABELS[goal.status]}</Tag>}
    />
  )
}

export function GoalHistory({ active, history }: GoalHistoryProps) {
  return (
    <Card>
      <CardHeader title="📈 Tus objetivos" />
      <div className="foodlist">
        {active ? <GoalRow goal={active} /> : <EmptyState>Aún no tienes un objetivo activo.</EmptyState>}
      </div>
      <h3 className="subsection-title">Objetivos anteriores</h3>
      {history.length === 0 ? (
        <p className="small muted">Aquí verás los objetivos que cumplas o dejes.</p>
      ) : (
        <div className="foodlist">
          {history.map((goal) => (
            <GoalRow key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </Card>
  )
}
