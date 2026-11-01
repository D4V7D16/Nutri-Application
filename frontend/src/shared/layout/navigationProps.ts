import type { AppRoute } from '@/shared/config/routes'

export interface NavigationProps {
  activePath: string
  onNavigate: (path: AppRoute) => void
}
