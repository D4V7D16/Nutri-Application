import { WARNINGS_COPY } from '../constants'
import { useWarnings } from '../hooks/useWarnings'

// Banner for the newest unread warning suggesting professional support.
export function ProfessionalSupportBanner() {
  const { professionalSupportWarning, isSaving, markAsRead } = useWarnings()
  if (!professionalSupportWarning) return null

  return (
    <div className="notice support-banner" role="status">
      <span>💚 {professionalSupportWarning.message}</span>
      <button type="button" className="text-link" disabled={isSaving} onClick={() => markAsRead(professionalSupportWarning.id)}>
        {WARNINGS_COPY.dismissBanner}
      </button>
    </div>
  )
}
