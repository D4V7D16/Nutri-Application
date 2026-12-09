export const ROUTES = {
  root: '/',
  login: '/login',
  resetPassword: '/restablecer-contrasena',
  plan: '/plan',
  weeklyPlan: '/plan/semanal',
  pantry: '/despensa',
  diagnosis: '/diagnostico',
  progress: '/progreso',
  routine: '/rutina',
  profile: '/perfil',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]
