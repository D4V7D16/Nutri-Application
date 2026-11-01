import { useEffect, useState, type ReactNode } from 'react'
import { ToastContext } from './ToastContext'

const TOAST_DURATION_MS = 2400

interface ToastMessage {
  id: number
  text: string
}

// Shows one toast at a time; a new message replaces the current one and restarts the timer.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null)

  useEffect(() => {
    if (!toast) return
    const timeoutId = window.setTimeout(() => setToast(null), TOAST_DURATION_MS)
    return () => window.clearTimeout(timeoutId)
  }, [toast])

  const showToast = (text: string) => setToast({ id: Date.now(), text })

  return (
    <ToastContext value={showToast}>
      {children}
      {toast && (
        <div key={toast.id} className="toast" role="status">
          {toast.text}
        </div>
      )}
    </ToastContext>
  )
}
