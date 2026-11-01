import type { Ref } from 'react'
import { createPortal } from 'react-dom'
import { EmptyState } from '@/shared/ui'
import { WARNINGS_COPY, WARNINGS_PANEL_ID } from '../constants'
import type { Warning } from '../types'
import { WarningItem } from './WarningItem'

interface WarningsPanelProps {
  ref: Ref<HTMLDivElement>
  warnings: readonly Warning[]
  unreadCount: number
  onMarkRead: (warningId: string) => void
  onMarkAllRead: () => void
}

// Rendered in a portal so the mobile bottom sheet can sit above the sticky topbar and bottom nav.
export function WarningsPanel({ ref, warnings, unreadCount, onMarkRead, onMarkAllRead }: WarningsPanelProps) {
  return createPortal(
    <>
      <div className="sheet-backdrop" aria-hidden="true" />
      <div ref={ref} id={WARNINGS_PANEL_ID} className="warnings-panel" role="dialog" aria-label={WARNINGS_COPY.title} tabIndex={-1}>
        <div className="split warnings-panel-head">
          <h2>{WARNINGS_COPY.title}</h2>
          <button type="button" className="text-link" disabled={unreadCount === 0} onClick={onMarkAllRead}>
            {WARNINGS_COPY.markAllRead}
          </button>
        </div>
        {warnings.length === 0 ? (
          <EmptyState>{WARNINGS_COPY.empty}</EmptyState>
        ) : (
          <ul className="warning-list">
            {warnings.map((warning) => (
              <WarningItem key={warning.id} warning={warning} onMarkRead={onMarkRead} />
            ))}
          </ul>
        )}
      </div>
    </>,
    document.body,
  )
}
