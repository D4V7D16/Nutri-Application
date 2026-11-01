import { Button, Card, CardHeader, Tag } from '@/shared/ui'
import { DAILY_MOVEMENT_MINUTES } from '../constants'

interface MovementCardProps {
  done: boolean
  onToggle: () => void
}

export function MovementCard({ done, onToggle }: MovementCardProps) {
  return (
    <Card wide>
      <CardHeader title="🚶 Movimiento diario" aside={<Tag>Recomendado</Tag>} />
      <p className="muted">Caminata o ejercicio ligero · {DAILY_MOVEMENT_MINUTES} minutos a tu paso suave.</p>
      <Button variant="secondary" aria-pressed={done} onClick={onToggle}>
        {done ? '✓ Actividad realizada' : '○ Marcar actividad como realizada'}
      </Button>
    </Card>
  )
}
