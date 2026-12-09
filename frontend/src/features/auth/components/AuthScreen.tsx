import type { ReactNode } from 'react'
import { APP_NAME } from '@/shared/config/app'
import { Logo } from '@/shared/ui'
import { LoginHero } from './LoginHero'

interface AuthScreenProps {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
}

// Shared layout of the public auth screens: brand hero on the left, form panel on the right.
export function AuthScreen({ eyebrow, title, subtitle, children }: AuthScreenProps) {
  return (
    <section className="login-screen">
      <LoginHero />
      <div className="login-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <Logo />
            <strong>{APP_NAME}</strong>
          </div>
          <div className="eyebrow">{eyebrow}</div>
          <h2>{title}</h2>
          <p className="sub">{subtitle}</p>
          {children}
          <p className="login-privacy">♧ Tus datos son importantes. Solo los usamos para personalizar tus recomendaciones.</p>
        </div>
      </div>
    </section>
  )
}
