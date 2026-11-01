import type { ReactNode } from 'react'

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="stats">{children}</div>
}

interface StatProps {
  value: ReactNode
  label: string
}

export function Stat({ value, label }: StatProps) {
  return (
    <div className="stat">
      <div className="num">{value}</div>
      <small>{label}</small>
    </div>
  )
}
