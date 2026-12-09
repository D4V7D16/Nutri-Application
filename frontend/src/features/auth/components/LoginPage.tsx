import { useLocation } from 'react-router'
import { LOGIN_MODE_COPY } from '../constants'
import { useLoginForm } from '../hooks/useLoginForm'
import { readLoginLocationState } from '../lib/loginLocationState'
import { AuthNotice } from './AuthFeedback'
import { AuthScreen } from './AuthScreen'
import { LoginForm } from './LoginForm'

// Other screens can open it in a given mode or with a notice (e.g. after a password reset) through router state.
export function LoginPage() {
  const { mode: initialMode, notice } = readLoginLocationState(useLocation().state)
  const form = useLoginForm(initialMode)
  const copy = LOGIN_MODE_COPY[form.mode]

  return (
    <AuthScreen eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle}>
      {notice && form.mode === 'login' && <AuthNotice>{notice}</AuthNotice>}
      <LoginForm form={form} />
      <p className="signup-copy">
        {copy.switchPrompt}{' '}
        <button type="button" className="text-link" onClick={() => form.changeMode(copy.switchTarget)}>
          {copy.switchAction}
        </button>
      </p>
    </AuthScreen>
  )
}
