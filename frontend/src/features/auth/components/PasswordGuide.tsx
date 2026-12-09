import { getPasswordRequirements } from '../lib/credentials'

export function PasswordGuide({ password }: { password: string }) {
  const requirements = getPasswordRequirements(password)
  const fulfilled = requirements.filter((requirement) => requirement.valid).length
  const total = requirements.length

  return (
    <div className="password-guide">
      <div className="password-guide-header">
        <strong>Seguridad de tu contraseña</strong>
        <span>
          {fulfilled} de {total} requisitos
        </span>
      </div>

      <div
        className="password-guide-progress"
        role="progressbar"
        aria-label="Requisitos de contraseña cumplidos"
        aria-valuenow={fulfilled}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <span style={{ width: `${(fulfilled / total) * 100}%` }} />
      </div>

      <ul className="password-guide-list">
        {requirements.map((requirement) => (
          <li key={requirement.id} className={requirement.valid ? 'valid' : ''}>
            <span aria-hidden="true">{requirement.valid ? '✓' : '○'}</span>
            {requirement.label}
          </li>
        ))}
      </ul>

      <div className="password-guide-footer">
        <span>{password.length} caracteres ingresados</span>
        <span>{fulfilled === total ? '✓ Requisitos completos' : 'Pendiente'}</span>
      </div>
    </div>
  )
}
