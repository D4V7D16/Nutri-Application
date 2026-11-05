import type { SubmitEvent } from 'react'
import { Button, FieldShell } from '@/shared/ui'
import { LOGIN_MODE_COPY } from '../constants'
import type { LoginFormController } from '../hooks/useLoginForm'
import { PasswordField } from './PasswordField'
import './LoginForm.css'

export function LoginForm({ form }: { form: LoginFormController }) {
  const isForgotMode = form.mode === 'forgot'

const passwordRequirements = [
  {
    id: 'length',
    label: 'Más de 8 caracteres (mínimo 9)',
    valid: form.password.length > 8,
  },
  {
    id: 'number',
    label: 'Al menos un número (0–9)',
    valid: /\d/.test(form.password),
  },
  {
    id: 'special',
    label: 'Al menos un carácter especial (!, @, #, etc.)',
    valid: /[^\p{L}\p{N}\s]/u.test(form.password),
  },
]

const fulfilledRequirements = passwordRequirements.filter(
  (requirement) => requirement.valid
).length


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
          
          onValueChange={(value) => {
            form.clearAuthError()
            form.setPassword(value)
          }}

          onToggleVisibility={form.togglePasswordVisibility}
          onForgot={() => form.changeMode('forgot')}
        />
        
      )}


      {form.mode === 'login' && form.authError && (
        <div
          className="auth-login-alert"
          role="alert"
        >
          <strong>No pudimos iniciar sesión</strong>
          <p>{form.authError}</p>
        </div>
      )}

      {form.mode === 'signup' && (
        <div className="password-guide">
          <div className="password-guide-header">
            <strong>Seguridad de tu contraseña</strong>
            <span>{fulfilledRequirements} de 3 requisitos</span>
          </div>

          <div
            className="password-guide-progress"
            role="progressbar"
            aria-label="Requisitos de contraseña cumplidos"
            aria-valuenow={fulfilledRequirements}
            aria-valuemin={0}
            aria-valuemax={3}
          >
           
          <div
            className="password-guide-progress"
            role="progressbar"
            aria-label="Requisitos de contraseña cumplidos"
            aria-valuenow={fulfilledRequirements}
            aria-valuemin={0}
            aria-valuemax={3}
          >
            <span
              style={{
                width: String((fulfilledRequirements / 3) * 100) + '%',
              }}
            />
          </div>

          </div>

          <ul className="password-guide-list">
            {passwordRequirements.map((requirement) => (
              <li
                key={requirement.id}
                className={requirement.valid ? 'valid' : ''}
              >
                <span aria-hidden="true">
                  {requirement.valid ? '✓' : '○'}
                </span>
                {requirement.label}
              </li>
            ))}
          </ul>

          <div className="password-guide-footer">
            <span>{form.password.length} caracteres ingresados</span>
            <span>
              {fulfilledRequirements === 3
                ? '✓ Requisitos completos'
                : 'Pendiente'}
            </span>
          </div>
        </div>
      )}
        
{form.mode === 'signup' && (
  <>
    <FieldShell
      id="confirmPassword"
      label="Confirmar contraseña"
    >
      <input
        id="confirmPassword"
        type="password"
        placeholder="Repite tu contraseña"
        autoComplete="new-password"
        required
        value={form.confirmPassword}
        onChange={(event) =>
          form.setConfirmPassword(event.target.value)
        }
      />
    </FieldShell>

    {form.confirmPassword.length > 0 && (
      <p
        className={`password-match ${
          form.password === form.confirmPassword
            ? 'is-valid'
            : 'is-invalid'
        }`}
        role="status"
        aria-live="polite"
      >
        {form.password === form.confirmPassword
          ? '✓ Las contraseñas coinciden'
          : '✕ Las contraseñas no coinciden'}
      </p>
    )}
  </>
)}

{form.mode === 'login' && (
  <label className="remember-row">
    <input
      type="checkbox"
      checked={form.rememberMe}
      
onChange={(event) => {
  form.clearAuthError()
  form.setEmail(event.target.value)
}}

    />
    Recordarme en este dispositivo
  </label>
)}

     

<Button
  type="submit"
  fullWidth
  className="login-submit"
  disabled={form.isSubmitting}
>
  {form.isSubmitting ? (
    <>
      <span className="login-spinner" aria-hidden="true" />
      {form.mode === 'signup'
        ? 'Creando cuenta...'
        : 'Iniciando sesión...'}
    </>
  ) : (
    <>
      {LOGIN_MODE_COPY[form.mode].submitLabel}
      <span>→</span>
    </>
  )}
</Button>


    </form>
  )
}