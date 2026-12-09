import { FieldShell } from '@/shared/ui'

interface ConfirmPasswordFieldProps {
  password: string
  value: string
  onValueChange: (value: string) => void
}

// Confirmation input with a live match indicator against the password typed above it.
export function ConfirmPasswordField({ password, value, onValueChange }: ConfirmPasswordFieldProps) {
  const passwordsMatch = password === value

  return (
    <>
      <FieldShell id="confirmPassword" label="Confirmar contraseña">
        <input
          id="confirmPassword"
          type="password"
          placeholder="Repite tu contraseña"
          autoComplete="new-password"
          required
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
        />
      </FieldShell>

      {value.length > 0 && (
        <p className={`password-match ${passwordsMatch ? 'is-valid' : 'is-invalid'}`} role="status" aria-live="polite">
          {passwordsMatch ? '✓ Las contraseñas coinciden' : '✕ Las contraseñas no coinciden'}
        </p>
      )}
    </>
  )
}
