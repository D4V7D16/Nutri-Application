import { APP_NAME } from '@/shared/config/app'
import { Button, Logo } from '@/shared/ui'
import { LOGIN_MODE_COPY } from '../constants'
import { useLoginForm } from '../hooks/useLoginForm'
import { LoginForm } from './LoginForm'
import { LoginHero } from './LoginHero'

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
          
          <div className="eyebrow">
            {form.mode === 'signup'
              ? 'COMIENZA TU BIENESTAR'
              : form.mode === 'forgot'
                ? 'RECUPERA TU ACCESO'
                : 'BIENVENIDO DE NUEVO'}
          </div>

          <h2>{copy.title}</h2>
          <p className="sub">{copy.subtitle}</p>
          <LoginForm form={form} />
          <div className="login-divider">
            <span>o</span>
          </div>
          <Button variant="secondary" fullWidth onClick={() => void form.enterDemo()}>
            Explorar demostración
          </Button>
          <p className="signup-copy">
            {copy.switchPrompt}{' '}
            <button type="button" className="text-link" onClick={() => form.changeMode(copy.switchTarget)}>
              {copy.switchAction}
            </button>
          </p>
          <p className="login-privacy">♧ Tus datos son importantes. Este prototipo no envía información a ningún servidor.</p>
        </div>
      </div>
    </section>
  )
}
