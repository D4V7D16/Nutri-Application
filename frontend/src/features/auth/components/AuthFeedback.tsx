import type { ReactNode } from 'react'
import './LoginForm.css'

interface AuthFeedbackProps {
  title?: string
  children: ReactNode
}

export function AuthAlert({ title, children }: AuthFeedbackProps) {
  return (
    <div className="auth-login-alert" role="alert">
      {title && <strong>{title}</strong>}
      <p>{children}</p>
    </div>
  )
}

export function AuthNotice({ title, children }: AuthFeedbackProps) {
  return (
    <div className="auth-login-notice" role="status" aria-live="polite">
      {title && <strong>{title}</strong>}
      <p>{children}</p>
    </div>
  )
}
