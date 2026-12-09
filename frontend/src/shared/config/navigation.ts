import { ROUTES, type AppRoute } from './routes'

export interface NavItem {
  path: AppRoute
  label: string
  shortLabel: string
  icon: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  { path: ROUTES.plan, label: 'Mi plan', shortLabel: 'Plan', icon: '▤' },
  { path: ROUTES.weeklyPlan, label: 'Plan semanal', shortLabel: 'Semana', icon: '▥' },
  { path: ROUTES.pantry, label: 'Despensa', shortLabel: 'Despensa', icon: '▦' },
  { path: ROUTES.diagnosis, label: 'Diagnóstico', shortLabel: 'Diagnóstico', icon: '♧' },
  { path: ROUTES.progress, label: 'Progreso', shortLabel: 'Progreso', icon: '⌁' },
  { path: ROUTES.routine, label: 'Rutina', shortLabel: 'Rutina', icon: '◈' },
  { path: ROUTES.profile, label: 'Perfil', shortLabel: 'Perfil', icon: '◎' },
]
