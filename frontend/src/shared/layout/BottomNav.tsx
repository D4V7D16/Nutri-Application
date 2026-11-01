import { NAV_ITEMS } from '@/shared/config/navigation'
import { cx } from '@/shared/lib/classNames'
import type { NavigationProps } from './navigationProps'

export function BottomNav({ activePath, onNavigate }: NavigationProps) {
  return (
    <nav className="bottomnav" aria-label="Navegación móvil">
      {NAV_ITEMS.map((item) => {
        const isActive = item.path === activePath
        return (
          <button
            key={item.path}
            type="button"
            className={cx(isActive && 'active')}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(item.path)}
          >
            <span>{item.icon}</span>
            <span>{item.shortLabel}</span>
          </button>
        )
      })}
    </nav>
  )
}
