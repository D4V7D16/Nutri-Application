import { useNavigate } from 'react-router'
import { useAuth, useRequiredUser } from '@/features/auth'
import { ROUTES } from '@/shared/config/routes'
import { PageHeader, Pill, useToast } from '@/shared/ui'
import { PROFILE_MESSAGES } from '../constants'
import { AlertsCard } from './AlertsCard'
import { PrivacyCard } from './PrivacyCard'
import { UserDataCard } from './UserDataCard'

export function ProfilePage() {
  const user = useRequiredUser()
  const { resetAllData } = useAuth()
  const showToast = useToast()
  const navigate = useNavigate()

  const handleResetData = () => {
    if (!window.confirm(PROFILE_MESSAGES.resetConfirm)) return
    resetAllData()
    showToast(PROFILE_MESSAGES.resetDone)
  }

  return (
    <section>
      <PageHeader
        eyebrow="Tu cuenta · HU-01"
        title="Mi perfil"
        subtitle="Administra tus datos y preferencias de experiencia."
        aside={<Pill>Cuenta de prueba</Pill>}
      />
      <div className="grid">
        <UserDataCard user={user} />
        <AlertsCard userId={user.id} />
        <PrivacyCard onEditDiagnosis={() => void navigate(ROUTES.diagnosis)} onResetData={handleResetData} />
      </div>
    </section>
  )
}
