import type { GenerationCopy, GenerationFeedback } from './generationFeedback'
import { GenerationStatus } from './GenerationStatus'
import { PrerequisitesCard } from './PrerequisitesCard'

interface GenerationFeedbackPanelProps {
  isGenerating: boolean
  feedback: GenerationFeedback
  copy: GenerationCopy
}

export function GenerationFeedbackPanel({ isGenerating, feedback, copy }: GenerationFeedbackPanelProps) {
  return (
    <div className="generation-feedback">
      {isGenerating && <GenerationStatus title={copy.generating} hint={copy.generatingHint} />}
      {feedback.missing.length > 0 && <PrerequisitesCard title={copy.prerequisitesTitle} missing={feedback.missing} />}
      {feedback.error && (
        <p className="form-error" role="alert">
          {feedback.error}
        </p>
      )}
      {feedback.notice && (
        <p className="form-success" role="status">
          {feedback.notice}
        </p>
      )}
    </div>
  )
}
