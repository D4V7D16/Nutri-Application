import type { SubmitEvent } from 'react'
import { Button, FieldShell } from '@/shared/ui'
import { LOGIN_MODE_COPY } from '../constants'
import type { LoginFormController } from '../hooks/useLoginForm'
import { PasswordField } from './PasswordField'

export function LoginForm({ form }: { form: LoginFormController }) {
  const isForgotMode = form.mode === 'forgot'

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    void form.submit()
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldShell id="loginEmail" label="Correo electrónico">
        <input
          id="loginEmail"
          type="email"
          placeholder="tu@correo.com"
          autoComplete="username"
          required
          value={form.email}
          onChange={(event) => form.setEmail(event.target.value)}
        />
      </FieldShell>
      {!isForgotMode && (
        <PasswordField
          value={form.password}
          isVisible={form.isPasswordVisible}
          showForgotLink={form.mode === 'login'}
          onValueChange={form.setPassword}
          onToggleVisibility={form.togglePasswordVisibility}
          onForgot={() => form.changeMode('forgot')}
        />
      )}
      <label className="remember-row">
        <input type="checkbox" checked={form.rememberMe} onChange={(event) => form.setRememberMe(event.target.checked)} /> Recordarme en
        este dispositivo
      </label>
      <Button type="submit" fullWidth className="login-submit">
        {LOGIN_MODE_COPY[form.mode].submitLabel} <span>→</span>
      </Button>
    </form>
  )
}
