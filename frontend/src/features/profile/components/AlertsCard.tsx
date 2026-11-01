import { Button, Card, CardHeader, ChoiceCard } from '@/shared/ui'
import { ALERT_OPTIONS } from '../constants'
import { useAlertPreferences } from '../hooks/useAlertPreferences'

export function AlertsCard({ userId }: { userId: string }) {
  const { preferences, toggle, save } = useAlertPreferences(userId)

  return (
    <Card>
      <CardHeader title="🔔 Alertas y recomendaciones · HU-06" />
      <p className="muted">Configura recordatorios de hábitos y avisos del plan.</p>
      {ALERT_OPTIONS.map((option) => (
        <ChoiceCard
          key={option.key}
          type="checkbox"
          checked={preferences[option.key]}
          title={option.title}
          description={option.description}
          onChange={(checked) => toggle(option.key, checked)}
        />
      ))}
      <Button variant="secondary" onClick={save}>
        Guardar preferencias
      </Button>
    </Card>
  )
}
