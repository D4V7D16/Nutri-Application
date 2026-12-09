import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDismissableLayer } from '@/shared/hooks/useDismissableLayer'
import { WARNINGS_COPY, WARNINGS_PANEL_ID } from '../constants'
import { useWarnings } from '../hooks/useWarnings'
import { WarningsPanel } from './WarningsPanel'

const MAX_BADGE_COUNT = 9

interface WarningsMenuProps {
  userId?: string
}

// Topbar bell with unread badge; userId is kept only for existing callers, warnings belong to the token's user.
export const WarningsMenu: (props: WarningsMenuProps) => ReactNode = () => {
  const { query, warnings, unreadCount, isSaving, markAsRead, markAllAsRead } = useWarnings()
  const [isOpen, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = () => setOpen(false)
  const closeAndRestoreFocus = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  useDismissableLayer({ isOpen, insideRefs: [triggerRef, panelRef], onDismiss: close, onEscape: closeAndRestoreFocus })

  useEffect(() => {
    if (isOpen) panelRef.current?.focus()
  }, [isOpen])

  const badge = unreadCount > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : String(unreadCount)

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="bell"
        aria-label={`${WARNINGS_COPY.bellLabel}, ${unreadCount} ${WARNINGS_COPY.unreadSuffix}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? WARNINGS_PANEL_ID : undefined}
        onClick={() => setOpen((open) => !open)}
      >
        🔔
        {unreadCount > 0 && (
          <span className="bell-badge" aria-hidden="true">
            {badge}
          </span>
        )}
      </button>
      {isOpen && (
        <WarningsPanel
          ref={panelRef}
          query={query}
          warnings={warnings}
          unreadCount={unreadCount}
          isSaving={isSaving}
          onMarkRead={markAsRead}
          onMarkAllRead={markAllAsRead}
        />
      )}
    </>
  )
}
