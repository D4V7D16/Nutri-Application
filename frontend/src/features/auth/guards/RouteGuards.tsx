import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { useAuth } from '../context/useAuth'

export function RequireAuth() {
  const { user } = useAuth()
  return user ? <Outlet /> : <Navigate to={ROUTES.login} replace />
}

// Signed-in users go to the root route, where the app decides between profile, initial setup and plan.
export function RedirectIfAuthenticated() {
  const { user } = useAuth()
  return user ? <Navigate to={ROUTES.root} replace /> : <Outlet />
}
