import { Button, Card, CardHeader } from '@/shared/ui'
import './PrivacyCard.css'

interface PrivacyCardProps {
  onEditDiagnosis: () => void
  onLogout: () => void
  onDeleteAccount: () => void
}

export function PrivacyCard({ onEditDiagnosis, onLogout, onDeleteAccount }: PrivacyCardProps) {
  return (
    <Card wide>
      <CardHeader title="🛡 Privacidad y seguridad" />

      <p className="privacy-description">Administra la información de tu cuenta y las opciones disponibles para gestionar tus datos.</p>

      <div className="privacy-options">
        <section className="privacy-option">
          <div className="privacy-option-icon">📋</div>
          <div className="privacy-option-content">
            <h3>Información de diagnóstico</h3>
            <p>Consulta o actualiza los datos utilizados para personalizar tus recomendaciones.</p>
            <Button variant="secondary" onClick={onEditDiagnosis}>
              Editar diagnóstico →
            </Button>
          </div>
        </section>

        <section className="privacy-option">
          <div className="privacy-option-icon">🔒</div>
          <div className="privacy-option-content">
            <h3>Cerrar sesión</h3>
            <p>Sal de tu cuenta en este dispositivo. Para volver a ver tu información deberás iniciar sesión de nuevo.</p>
            <Button variant="secondary" onClick={onLogout}>
              Cerrar sesión
            </Button>
          </div>
        </section>

        <section className="privacy-option privacy-danger">
          <div className="privacy-option-icon">🗑️</div>
          <div className="privacy-option-content">
            <h3>Eliminar cuenta · HU-04</h3>
            <p>
              Elimina tu cuenta y toda tu información asociada: perfil, mediciones, objetivos, despensa, planes, rutinas y
              advertencias. Esta acción no se puede deshacer.
            </p>
            <Button variant="danger" onClick={onDeleteAccount}>
              Eliminar cuenta
            </Button>
          </div>
        </section>
      </div>
    </Card>
  )
}
