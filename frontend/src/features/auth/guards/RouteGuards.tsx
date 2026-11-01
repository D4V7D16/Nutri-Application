import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { useAuth } from '../context/useAuth'

export function RequireAuth() {
  const { user } = useAuth()
  return user ? <Outlet /> : <Navigate to={ROUTES.login} replace />
}

export function RedirectIfAuthenticated() {
  const { user } = useAuth()
  return user ? <Navigate to={ROUTES.plan} replace /> : <Outlet />
}
