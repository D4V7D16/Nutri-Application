import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/classNames'

interface ListRowProps {
  kind?: 'food' | 'meal'
  className?: string
  icon: ReactNode
  eyebrow?: string
  title: ReactNode
  subtitle: ReactNode
  meta?: ReactNode
  children?: ReactNode
}

// Icon + text row shared by pantry, meal, condition and history lists; children render as trailing actions.
export function ListRow({ kind = 'food', className, icon, eyebrow, title, subtitle, meta, children }: ListRowProps) {
  return (
    <div className={cx(kind, className)}>
      <div className={`${kind}-icon`}>{icon}</div>
      <div className={`${kind}-info`}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <strong>{title}</strong>
        <small>{subtitle}</small>
        {meta && <div className="tag-row">{meta}</div>}
      </div>
      {children}
    </div>
  )
}
