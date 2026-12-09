// One registry so a mutation in one feature can refresh the server state another feature shows.
export const QUERY_KEYS = {
  currentUser: 'current-user',
  profile: 'profile',
  healthConditions: 'health-conditions',
  measurements: 'measurements',
  goals: 'goals',
  setupStatus: 'setup-status',
  warnings: 'warnings',
  routine: 'routine',
  pantry: 'pantry',
  mealPlans: 'meal-plans',
} as const
