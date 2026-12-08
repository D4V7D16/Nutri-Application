import { useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { Button, Card, CardHeader } from '@/shared/ui'

// Same prerequisites as the weekly plan (HU-11): profile, a measurement and an active goal.
export function RoutinePrerequisitesCard({ missing }: { missing: readonly string[] }) {
  const navigate = useNavigate()

  return (
    <Card>
      <CardHeader title="Completa tus datos para generar la rutina" />
      <p className="muted" style={{ marginBottom: '0.75rem' }}>
        Para personalizar tu rutina con IA necesitamos los siguientes datos:
      </p>
      <ul style={{ paddingLeft: '1.25rem', marginBottom: '1rem' }}>
        {missing.map((message) => (
          <li key={message} style={{ marginBottom: '0.25rem', fontSize: '0.9rem' }}>
            {message}
          </li>
        ))}
      </ul>
      <Button fullWidth onClick={() => void navigate(ROUTES.diagnosis)}>
        Ir al diagnóstico →
      </Button>
    </Card>
  )
}
