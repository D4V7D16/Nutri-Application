export const PREREQUISITES_MISSING_CODE = 'PREREQUISITES_MISSING'

export const GENERATION_LIMIT_CODE = 'TOO_MANY_REQUESTS'

export const GENERATION_LIMIT_MESSAGES = {
  retryIn: (minutes: number) =>
    `Alcanzaste el límite de generaciones. Intenta de nuevo en ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`,
  retryLater: 'Alcanzaste el límite de generaciones. Intenta de nuevo más tarde.',
} as const
