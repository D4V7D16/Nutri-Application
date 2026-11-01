import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/classNames'

interface CardProps {
  wide?: boolean
  children: ReactNode
}

export function Card({ wide = false, children }: CardProps) {
  return <div className={cx('card', wide && 'wide')}>{children}</div>
}

interface CardHeaderProps {
  title: ReactNode
  aside?: ReactNode
  className?: string
}

// Card title; with an aside it renders the split header row used across the mockup.
export function CardHeader({ title, aside, className }: CardHeaderProps) {
  if (aside === undefined) return <h2 className={className}>{title}</h2>
  return (
    <div className="split">
      <h2 className={className}>{title}</h2>
      {aside}
    </div>
  )
}
