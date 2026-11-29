import { useNavigate } from 'react-router'
import type { SetupStatus } from '@/features/diagnosis'
import { ROUTES } from '@/shared/config/routes'
import { Button, Card, CardHeader } from '@/shared/ui'

interface MissingItem {
  label: string
  key: keyof Pick<SetupStatus, 'conditions' | 'measurement' | 'goal'>
}

const MISSING_LABELS: MissingItem[] = [
  { key: 'conditions', label: 'Registrar condiciones de salud (paso 1 del diagnóstico)' },
  { key: 'measurement', label: 'Registrar una medición base (paso 2 del diagnóstico)' },
  { key: 'goal', label: 'Definir un objetivo activo (paso 3 del diagnóstico)' },
]

export function RoutinePrerequisitesCard({ status }: { status: SetupStatus }) {
  const navigate = useNavigate()
  const missing = MISSING_LABELS.filter((item) => !status[item.key])

  return (
    <Card>
      <CardHeader title="Completa tu diagnóstico para generar la rutina" />
      <p className="muted" style={{ marginBottom: '0.75rem' }}>
        Para personalizar tu rutina con IA necesitamos los siguientes datos:
      </p>
      <ul style={{ paddingLeft: '1.25rem', marginBottom: '1rem' }}>
        {missing.map((item) => (
          <li key={item.key} style={{ marginBottom: '0.25rem', fontSize: '0.9rem' }}>
            {item.label}
          </li>
        ))}
      </ul>
      <Button fullWidth onClick={() => void navigate(ROUTES.diagnosis)}>
        Ir al diagnóstico →
      </Button>
    </Card>
  )
}
