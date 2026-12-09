import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DeleteAccountModal, useLogout, useRequiredUser } from '@/features/auth'
import { QueryFallback } from '@/shared/api'
import { ROUTES } from '@/shared/config/routes'
import { Card, CardHeader, PageHeader } from '@/shared/ui'
import { PROFILE_MESSAGES } from '../constants'
import { useProfile } from '../hooks/useProfile'
import { AlertsCard } from './AlertsCard'
import { PrivacyCard } from './PrivacyCard'
import { UserDataCard } from './UserDataCard'

export function ProfilePage() {
  const user = useRequiredUser()
  const profile = useProfile()
  const logout = useLogout()
  const navigate = useNavigate()
  const [isDeleteOpen, setDeleteOpen] = useState(false)

  return (
    <section>
      <PageHeader
        eyebrow="CONFIGURACIÓN DE CUENTA"
        title="Mi perfil"
        subtitle="Consulta y administra tu información personal y las preferencias de tu cuenta."
      />

      <div className="grid">
        {profile.data ? (
          <UserDataCard profile={profile.data} />
        ) : (
          <Card>
            <CardHeader title="◎ Datos personales · HU-05" />
            <QueryFallback queries={[profile]} loadingLabel={PROFILE_MESSAGES.loading} />
          </Card>
        )}
        <AlertsCard userId={user.id} />
        <PrivacyCard
          onEditDiagnosis={() => void navigate(ROUTES.diagnosis)}
          onLogout={logout}
          onDeleteAccount={() => setDeleteOpen(true)}
        />
      </div>

      {isDeleteOpen && <DeleteAccountModal onClose={() => setDeleteOpen(false)} />}
    </section>
  )
}
