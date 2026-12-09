import { WEEKLY_PLAN_MESSAGES } from '../constants'

export function GenerationStatus() {
  return (
    <div className="generation-status" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <div>
        <strong>{WEEKLY_PLAN_MESSAGES.generating}</strong>
        <small>{WEEKLY_PLAN_MESSAGES.generatingHint}</small>
      </div>
    </div>
  )
}
