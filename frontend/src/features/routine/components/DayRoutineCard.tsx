import { Card, CardHeader, ListRow } from '@/shared/ui'
import { REST_DAY } from '../constants'
import { formatDayLabel } from '../lib/routineDays'
import type { RoutineDay } from '../types'
import { ExerciseRow } from './ExerciseRow'

export function DayRoutineCard({ day }: { day: RoutineDay }) {
  return (
    <Card>
      <CardHeader
        className="routine-day-title"
        title={formatDayLabel(day.date)}
        aside={<span className="small muted">Día {day.dayNumber}</span>}
      />
      <div className="foodlist">
        {day.exercises.length === 0 ? (
          <ListRow icon={REST_DAY.icon} title={REST_DAY.title} subtitle={REST_DAY.subtitle} />
        ) : (
          day.exercises.map((exercise) => <ExerciseRow key={exercise.id} exercise={exercise} />)
        )}
      </div>
    </Card>
  )
}
