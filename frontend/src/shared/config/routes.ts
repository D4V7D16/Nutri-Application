export const ROUTES = {
  root: '/',
  login: '/login',
  plan: '/plan',
  pantry: '/despensa',
  diagnosis: '/diagnostico',
  progress: '/progreso',
  profile: '/perfil',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]
