import { useRef, useState } from 'react'
import { NO_GENERATION_FEEDBACK, toFailureFeedback, type GenerationFeedback } from './generationFeedback'

interface GenerationOptions {
  request: () => Promise<void>
  successNotice?: string
}

// Runs one generation request at a time (the ref blocks double submits) and turns its outcome into page feedback.
export function useGeneration({ request, successNotice = '' }: GenerationOptions) {
  const [isGenerating, setGenerating] = useState(false)
  const [feedback, setFeedback] = useState<GenerationFeedback>(NO_GENERATION_FEEDBACK)
  const inFlight = useRef(false)

  const generate = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setGenerating(true)
    setFeedback(NO_GENERATION_FEEDBACK)
    try {
      await request()
      setFeedback({ ...NO_GENERATION_FEEDBACK, notice: successNotice })
    } catch (error) {
      setFeedback(toFailureFeedback(error))
    } finally {
      inFlight.current = false
      setGenerating(false)
    }
  }

  return { isGenerating, feedback, generate }
}
