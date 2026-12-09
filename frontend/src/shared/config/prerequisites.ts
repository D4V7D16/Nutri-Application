import { ROUTES, type AppRoute } from './routes'

export interface PrerequisiteLink {
  path: AppRoute
  label: string
}

export const PREREQUISITE_LINKS: Record<string, PrerequisiteLink> = {
  profile: { path: ROUTES.profile, label: 'Ir a mi perfil' },
  measurement: { path: ROUTES.diagnosis, label: 'Ir a Diagnóstico' },
  goal: { path: ROUTES.diagnosis, label: 'Ir a Diagnóstico' },
}

export const DEFAULT_PREREQUISITE_LINK: PrerequisiteLink = PREREQUISITE_LINKS.goal
