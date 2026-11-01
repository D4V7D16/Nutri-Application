import { WARNINGS_COPY } from '../constants'
import { useWarnings } from '../hooks/useWarnings'

// Soft banner for the newest unread warning that suggests professional support; dismissing marks it read.
export function ProfessionalSupportBanner({ userId }: { userId: string }) {
  const { professionalSupportWarning, markAsRead } = useWarnings(userId)
  if (!professionalSupportWarning) return null

  return (
    <div className="notice support-banner" role="status">
      <span>💚 {professionalSupportWarning.message}</span>
      <button type="button" className="text-link" onClick={() => markAsRead(professionalSupportWarning.id)}>
        {WARNINGS_COPY.dismissBanner}
      </button>
    </div>
  )
}
