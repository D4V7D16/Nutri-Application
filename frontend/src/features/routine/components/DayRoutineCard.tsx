import { Card, CardHeader } from '@/shared/ui'
import type { RoutineDay } from '../types'
import { ExerciseRow } from './ExerciseRow'

export function DayRoutineCard({ day }: { day: RoutineDay }) {
  return (
    <Card>
      <CardHeader title={`${day.dayLabel}`} />
      <div className="foodlist">
        {day.exercises.map((ex) => (
          <ExerciseRow key={ex.id} exercise={ex} />
        ))}
      </div>
    </Card>
  )
}
