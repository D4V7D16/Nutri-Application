import { FieldShell } from '@/shared/ui'

interface PasswordFieldProps {
  value: string
  isVisible: boolean
  autoComplete: 'current-password' | 'new-password'
  label?: string
  placeholder?: string
  onValueChange: (value: string) => void
  onToggleVisibility: () => void
  onForgot?: () => void
}

// The "forgot password" link is shown only when onForgot is given.
export function PasswordField({
  value,
  isVisible,
  autoComplete,
  label = 'Contraseña',
  placeholder = 'Ingresa tu contraseña',
  onValueChange,
  onToggleVisibility,
  onForgot,
}: PasswordFieldProps) {
  const toggleLabel = isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'
  const forgotLink = onForgot && (
    <button type="button" className="text-link" onClick={onForgot}>
      ¿Olvidaste tu contraseña?
    </button>
  )

  return (
    <FieldShell id="loginPassword" label={label} aside={forgotLink}>
      <div className="password-wrap">
        <input
          id="loginPassword"
          type={isVisible ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
        />
        <button
          type="button"
          aria-label={toggleLabel}
          aria-pressed={isVisible}
          title={toggleLabel}
          onClick={onToggleVisibility}
          style={{ display: 'grid', placeItems: 'center' }}
        >
          {isVisible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </FieldShell>
  )
}

const ICON_PROPS = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

function EyeOffIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.1A10.9 10.9 0 0 1 12 4.9c5 0 8.2 3.8 9.7 7.1a11.7 11.7 0 0 1-4.1 4.9" />
      <path d="M6.6 6.6A11.7 11.7 0 0 0 2.3 12c1.5 3.3 4.7 7.1 9.7 7.1a11 11 0 0 0 5.4-1.4" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M2.1 12s3.5-7 9.9-7 9.9 7 9.9 7-3.5 7-9.9 7-9.9-7-9.9-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}
