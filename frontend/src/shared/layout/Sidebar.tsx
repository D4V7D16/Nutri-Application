import { APP_NAME, APP_VERSION } from '@/shared/config/app'
import { NAV_ITEMS } from '@/shared/config/navigation'
import { cx } from '@/shared/lib/classNames'
import type { NavigationProps } from './navigationProps'

export function Sidebar({ activePath, onNavigate }: NavigationProps) {
  return (
    <aside className="sidebar" aria-label="Navegación principal">
      {NAV_ITEMS.map((item) => {
        const isActive = item.path === activePath
        return (
          <button
            key={item.path}
            type="button"
            className={cx('navbtn', isActive && 'active')}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(item.path)}
          >
            <span className="ico">{item.icon}</span>
            {item.label}
          </button>
        )
      })}
      <div className="sidebar-note">
        Prototipo académico interactivo
        <br />
        <strong>
          {APP_NAME} · {APP_VERSION}
        </strong>
      </div>
    </aside>
  )
}
