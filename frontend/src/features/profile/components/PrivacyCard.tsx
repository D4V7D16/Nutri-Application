import { Button, Card, CardHeader } from '@/shared/ui'

interface PrivacyCardProps {
  onEditDiagnosis: () => void
  onResetData: () => void
}

export function PrivacyCard({ onEditDiagnosis, onResetData }: PrivacyCardProps) {
  return (
    <Card wide>
      <CardHeader title="🛡 Privacidad y seguridad" />
      <p className="muted">
        Este prototipo no tiene autenticación real, backend ni persistencia segura. Los formularios simulan el flujo de la
        aplicación para validar navegación y experiencia de usuario.
      </p>
      <div className="btnrow">
        <Button variant="secondary" onClick={onEditDiagnosis}>
          Editar diagnóstico →
        </Button>
        <Button variant="danger" onClick={onResetData}>
          Restablecer datos
        </Button>
      </div>
    </Card>
  )
}
