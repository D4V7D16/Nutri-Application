import { Button, EmptyState } from '@/shared/ui'
import type { QueryResult } from '../queryCache'
import './feedback.css'

interface QueryFallbackProps {
  queries: readonly QueryResult<unknown>[]
  loadingLabel?: string
}

// Placeholder while any query has no data yet: the first error with a retry, otherwise a loading message.
export function QueryFallback({ queries, loadingLabel = 'Cargando…' }: QueryFallbackProps) {
  const failed = queries.find((query) => query.error !== null)
  if (!failed?.error) return <EmptyState>{loadingLabel}</EmptyState>

  return (
    <div className="query-fallback" role="alert">
      <p className="form-error">{failed.error.message}</p>
      <Button variant="secondary" compact onClick={() => queries.forEach((query) => query.error && query.reload())}>
        Reintentar
      </Button>
    </div>
  )
}
