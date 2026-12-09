import { Link } from 'react-router'
import type { ApiErrorDetail } from '@/shared/api'
import { DEFAULT_PREREQUISITE_LINK, PREREQUISITE_LINKS } from '@/shared/config/prerequisites'
import { Card, CardHeader } from '@/shared/ui'
import { WEEKLY_PLAN_MESSAGES } from '../constants'

// Lists each prerequisite the API reported as missing, with a link to the screen that fixes it.
export function PlanPrerequisitesCard({ missing }: { missing: readonly ApiErrorDetail[] }) {
  return (
    <Card>
      <div role="alert">
        <CardHeader title={WEEKLY_PLAN_MESSAGES.prerequisitesTitle} />
        <ul className="prerequisite-list">
          {missing.map((item) => {
            const link = PREREQUISITE_LINKS[item.field] ?? DEFAULT_PREREQUISITE_LINK
            return (
              <li key={item.field}>
                <span>{item.message}</span>
                <Link className="btn secondary compact" to={link.path}>
                  {link.label} →
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </Card>
  )
}
