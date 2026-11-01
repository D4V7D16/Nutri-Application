import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow: string
  title: string
  subtitle: string
  aside?: ReactNode
}

export function PageHeader({ eyebrow, title, subtitle, aside }: PageHeaderProps) {
  return (
    <div className="pagehead">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="sub">{subtitle}</p>
      </div>
      {aside}
    </div>
  )
}
