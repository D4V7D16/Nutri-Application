import { Button, Card, CardHeader } from '@/shared/ui'

export function SetupCompleteCard({ onGoToPlan }: { onGoToPlan: () => void }) {
  return (
    <Card>
      <CardHeader title="✓ ¡Tu diagnóstico está completo!" />
      <p className="muted">
        Con esta información adaptaremos tus recomendaciones. Puedes volver a editar cada sección cuando quieras desde las
        pestañas.
      </p>
      <div className="btnrow">
        <Button onClick={onGoToPlan}>Ir a Mi plan →</Button>
      </div>
    </Card>
  )
}
