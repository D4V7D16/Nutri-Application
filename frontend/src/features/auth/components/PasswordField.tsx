import { FieldShell } from '@/shared/ui'

interface PasswordFieldProps {
  value: string
  isVisible: boolean
  showForgotLink: boolean
  onValueChange: (value: string) => void
  onToggleVisibility: () => void
  onForgot: () => void
}

export function PasswordField({ value, isVisible, showForgotLink, onValueChange, onToggleVisibility, onForgot }: PasswordFieldProps) {
  const forgotLink = showForgotLink && (
    <button type="button" className="text-link" onClick={onForgot}>
      ¿Olvidaste tu contraseña?
    </button>
  )

  return (
    <FieldShell id="loginPassword" label="Contraseña" aside={forgotLink}>
      <div className="password-wrap">
        <input
          id="loginPassword"
          type={isVisible ? 'text' : 'password'}
          placeholder="Ingresa tu contraseña"
          autoComplete="current-password"
          required
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
        />
        <button type="button" aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={onToggleVisibility}>
          {isVisible ? '◎' : '◉'}
        </button>
      </div>
    </FieldShell>
  )
}
