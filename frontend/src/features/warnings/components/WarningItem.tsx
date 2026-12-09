import { cx } from '@/shared/lib/classNames'
import { formatShortDate } from '@/shared/lib/format'
import { WARNINGS_COPY } from '../constants'
import { isUnread } from '../lib/warningList'
import type { Warning } from '../types'

interface WarningItemProps {
  warning: Warning
  isSaving: boolean
  onMarkRead: (warningId: string) => void
}

export function WarningItem({ warning, isSaving, onMarkRead }: WarningItemProps) {
  const unread = isUnread(warning)

  return (
    <li className={cx('warning-item', unread && 'unread')}>
      <p>{warning.message}</p>
      <div className="split small muted">
        <span>{formatShortDate(new Date(warning.createdAt))}</span>
        {unread && (
          <button type="button" className="text-link" disabled={isSaving} onClick={() => onMarkRead(warning.id)}>
            {WARNINGS_COPY.markRead}
          </button>
        )}
      </div>
    </li>
  )
}
