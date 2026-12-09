import { Navigate } from 'react-router'
import { useSetupStatus, type SetupStatus } from '@/features/diagnosis'
import { isPersonalDataIncomplete, useProfile, type Profile } from '@/features/profile'
import type { QueryResult } from '@/shared/api'
import { ROUTES, type AppRoute } from '@/shared/config/routes'
import { EmptyState } from '@/shared/ui'

const LOADING_LABEL = 'Preparando tu cuenta…'

// HU-02 entry order: personal data, then initial setup, then plan; a failed check never blocks entry.
function resolveHomeRoute(profile: QueryResult<Profile>, setupStatus: QueryResult<SetupStatus>): AppRoute | null {
  if (profile.isLoading || setupStatus.isLoading) return null
  if (profile.data && isPersonalDataIncomplete(profile.data)) return ROUTES.profile
  if (setupStatus.data && !setupStatus.data.isComplete) return ROUTES.diagnosis
  return ROUTES.plan
}

export function HomeRedirect() {
  const destination = resolveHomeRoute(useProfile(), useSetupStatus())
  if (destination) return <Navigate to={destination} replace />

  return (
    <main className="main">
      <EmptyState>{LOADING_LABEL}</EmptyState>
    </main>
  )
}
