import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { useAuth } from '../context/useAuth'
import { usePendingPersonalData } from '../hooks/usePendingPersonalData'

export function RequireAuth() {
  const { user } = useAuth()
  return user ? <Outlet /> : <Navigate to={ROUTES.login} replace />
}

// Right after a signup whose personal data was rejected, the profile page comes first so it can be fixed.
export function RedirectIfAuthenticated() {
  const { user } = useAuth()
  const pendingPersonalData = usePendingPersonalData()
  if (!user) return <Outlet />
  return <Navigate to={pendingPersonalData ? ROUTES.profile : ROUTES.plan} replace />
}
