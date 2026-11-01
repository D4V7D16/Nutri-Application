import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/classNames'

export type TagTone = 'neutral' | 'warn' | 'danger'

export function Pill({ children }: { children: ReactNode }) {
  return <span className="pill">{children}</span>
}

interface TagProps {
  tone?: TagTone
  children: ReactNode
}

export function Tag({ tone = 'neutral', children }: TagProps) {
  return <span className={cx('tag', tone !== 'neutral' && tone)}>{children}</span>
}
