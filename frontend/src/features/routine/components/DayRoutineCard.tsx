import { Card, CardHeader, ListRow } from '@/shared/ui'
import { REST_DAY } from '../constants'
import type { RoutineDay } from '../types'
import { ExerciseRow } from './ExerciseRow'

export function DayRoutineCard({ day }: { day: RoutineDay }) {
  return (
    <Card>
      <CardHeader title={day.dayLabel} />
      <div className="foodlist">
        {day.exercises.length === 0 ? (
          <ListRow icon={REST_DAY.icon} title={REST_DAY.title} subtitle={REST_DAY.subtitle} />
        ) : (
          day.exercises.map((ex) => <ExerciseRow key={ex.id} exercise={ex} />)
        )}
      </div>
    </Card>
  )
}
