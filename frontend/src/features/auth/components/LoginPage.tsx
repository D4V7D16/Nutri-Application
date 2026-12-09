import { APP_NAME } from '@/shared/config/app'
import { Logo } from '@/shared/ui'
import { LOGIN_MODE_COPY } from '../constants'
import { useLoginForm } from '../hooks/useLoginForm'
import { LoginForm } from './LoginForm'
import { LoginHero } from './LoginHero'

const EYEBROWS = { login: 'BIENVENIDO DE NUEVO', signup: 'COMIENZA TU BIENESTAR', forgot: 'RECUPERA TU ACCESO' } as const

export function LoginPage() {
  const form = useLoginForm()
  const copy = LOGIN_MODE_COPY[form.mode]

  return (
    <section className="login-screen">
      <LoginHero />
      <div className="login-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <Logo />
            <strong>{APP_NAME}</strong>
          </div>
          <div className="eyebrow">{EYEBROWS[form.mode]}</div>
          <h2>{copy.title}</h2>
          <p className="sub">{copy.subtitle}</p>
          <LoginForm form={form} />
          <p className="signup-copy">
            {copy.switchPrompt}{' '}
            <button type="button" className="text-link" onClick={() => form.changeMode(copy.switchTarget)}>
              {copy.switchAction}
            </button>
          </p>
          <p className="login-privacy">♧ Tus datos son importantes. Solo los usamos para personalizar tus recomendaciones.</p>
        </div>
      </div>
    </section>
  )
}
