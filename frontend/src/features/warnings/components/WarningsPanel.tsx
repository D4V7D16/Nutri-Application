import type { Ref } from 'react'
import { createPortal } from 'react-dom'
import { QueryFallback, type QueryResult } from '@/shared/api'
import { EmptyState } from '@/shared/ui'
import { WARNINGS_COPY, WARNINGS_PANEL_ID } from '../constants'
import type { Warning } from '../types'
import { WarningItem } from './WarningItem'

interface WarningsPanelProps {
  ref: Ref<HTMLDivElement>
  query: QueryResult<unknown>
  warnings: readonly Warning[]
  unreadCount: number
  isSaving: boolean
  onMarkRead: (warningId: string) => void
  onMarkAllRead: () => void
}

function WarningsContent({ query, warnings, isSaving, onMarkRead }: Omit<WarningsPanelProps, 'ref' | 'unreadCount' | 'onMarkAllRead'>) {
  if (query.data === undefined) return <QueryFallback queries={[query]} loadingLabel={WARNINGS_COPY.loading} />
  if (warnings.length === 0) return <EmptyState>{WARNINGS_COPY.empty}</EmptyState>
  return (
    <ul className="warning-list">
      {warnings.map((warning) => (
        <WarningItem key={warning.id} warning={warning} isSaving={isSaving} onMarkRead={onMarkRead} />
      ))}
    </ul>
  )
}

// Rendered in a portal so the mobile bottom sheet can sit above the sticky topbar and bottom nav.
export function WarningsPanel({ ref, query, warnings, unreadCount, isSaving, onMarkRead, onMarkAllRead }: WarningsPanelProps) {
  return createPortal(
    <>
      <div className="sheet-backdrop" aria-hidden="true" />
      <div ref={ref} id={WARNINGS_PANEL_ID} className="warnings-panel" role="dialog" aria-label={WARNINGS_COPY.title} tabIndex={-1}>
        <div className="split warnings-panel-head">
          <h2>{WARNINGS_COPY.title}</h2>
          <button type="button" className="text-link" disabled={unreadCount === 0 || isSaving} onClick={onMarkAllRead}>
            {WARNINGS_COPY.markAllRead}
          </button>
        </div>
        <WarningsContent query={query} warnings={warnings} isSaving={isSaving} onMarkRead={onMarkRead} />
      </div>
    </>,
    document.body,
  )
}
