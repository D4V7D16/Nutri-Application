
import { Button, Card, CardHeader } from '@/shared/ui'
import './PrivacyCard.css'

interface PrivacyCardProps {
  onEditDiagnosis: () => void
  onResetData: () => void
}

export function PrivacyCard({
  onEditDiagnosis,
  onResetData,
}: PrivacyCardProps) {
  return (
    <Card wide>
      <CardHeader title="🛡 Privacidad y seguridad" />

      <p className="privacy-description">
        Administra la información de tu cuenta
        y las opciones disponibles para gestionar tus datos.
      </p>

      <div className="privacy-options">

        {/* Información de diagnóstico */}
        <section className="privacy-option">
          <div className="privacy-option-icon">
            📋
          </div>

          <div className="privacy-option-content">
            <h3>Información de diagnóstico</h3>

            <p>
              Consulta o actualiza los datos utilizados
              para personalizar tus recomendaciones.
            </p>

            <Button
              variant="secondary"
              onClick={onEditDiagnosis}
            >
              Editar diagnóstico →
            </Button>
          </div>
        </section>

        {/* Restablecimiento de información */}
        <section className="privacy-option privacy-danger">
          <div className="privacy-option-icon">
            🗑️
          </div>

          <div className="privacy-option-content">
            <h3>Restablecer datos de la aplicación</h3>

            <p>
              Esta acción puede eliminar información
              guardada en la aplicación. Revisa la
              confirmación antes de continuar.
            </p>

            <Button
              variant="danger"
              onClick={onResetData}
            >
              Restablecer datos
            </Button>
          </div>
        </section>

      </div>
    </Card>
  )
}
