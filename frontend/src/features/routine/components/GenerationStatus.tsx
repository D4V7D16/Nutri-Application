import { ROUTINE_MESSAGES } from '../constants'

export function GenerationStatus() {
  return (
    <div className="generation-status" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <div>
        <strong>{ROUTINE_MESSAGES.generating}</strong>
        <small>{ROUTINE_MESSAGES.generatingHint}</small>
      </div>
    </div>
  )
}
