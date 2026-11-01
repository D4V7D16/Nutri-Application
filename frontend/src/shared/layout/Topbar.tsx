import type { ReactNode } from 'react'
import { APP_NAME, APP_TAGLINE } from '@/shared/config/app'
import { Logo } from '@/shared/ui'

interface TopbarProps {
  accountInitial?: string
  actions?: ReactNode
  onAccountClick?: () => void
}

export function Topbar({ accountInitial, actions, onAccountClick }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <Logo />
        <span>{APP_NAME}</span>
      </div>
      <div className="top-right">
        <span className="date">{APP_TAGLINE}</span>
        {actions}
        {accountInitial && (
          <button type="button" className="avatar" title="Cerrar sesión" aria-label="Cerrar sesión" onClick={onAccountClick}>
            {accountInitial}
          </button>
        )}
      </div>
    </header>
  )
}
