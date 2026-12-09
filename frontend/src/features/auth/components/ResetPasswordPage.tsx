import { Link } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { RESET_PASSWORD_COPY } from '../constants'
import { useResetPasswordForm } from '../hooks/useResetPasswordForm'
import type { LoginLocationState } from '../types'
import { AuthAlert } from './AuthFeedback'
import { AuthScreen } from './AuthScreen'
import { ResetPasswordForm } from './ResetPasswordForm'

const REQUEST_NEW_LINK_STATE: LoginLocationState = { mode: 'forgot' }

// Opened from the recovery email link (?token=...); a missing or rejected token offers to request a new link.
export function ResetPasswordPage() {
  const form = useResetPasswordForm()
  const canReset = form.hasToken && !form.isLinkInvalid

  return (
    <AuthScreen eyebrow={RESET_PASSWORD_COPY.eyebrow} title={RESET_PASSWORD_COPY.title} subtitle={RESET_PASSWORD_COPY.subtitle}>
      {!form.hasToken && <AuthAlert title={RESET_PASSWORD_COPY.missingTokenTitle}>{RESET_PASSWORD_COPY.missingToken}</AuthAlert>}
      {form.isLinkInvalid && <AuthAlert title={RESET_PASSWORD_COPY.invalidTokenTitle}>{RESET_PASSWORD_COPY.invalidToken}</AuthAlert>}
      {canReset && <ResetPasswordForm form={form} />}
      <p className="signup-copy">
        {canReset ? (
          <Link className="text-link" to={ROUTES.login}>
            {RESET_PASSWORD_COPY.backToLogin}
          </Link>
        ) : (
          <Link className="text-link" to={ROUTES.login} state={REQUEST_NEW_LINK_STATE}>
            {RESET_PASSWORD_COPY.requestNewLink}
          </Link>
        )}
      </p>
    </AuthScreen>
  )
}
