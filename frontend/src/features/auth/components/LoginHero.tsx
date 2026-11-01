import { APP_NAME, APP_TAGLINE } from '@/shared/config/app'
import { Logo } from '@/shared/ui'
import { LOGIN_HERO_POINTS } from '../constants'

export function LoginHero() {
  return (
    <div className="login-hero">
      <div className="login-brand">
        <Logo />
        <span>{APP_NAME}</span>
      </div>
      <div className="hero-copy">
        <span className="hero-badge">✦ {APP_TAGLINE}</span>
        <h1>
          Pequeños hábitos.
          <br />
          <em>Grandes cambios.</em>
        </h1>
        <p>Un espacio para conocer tu cuerpo, organizar tus alimentos y avanzar hacia tus objetivos con hábitos sostenibles.</p>
        <div className="hero-points">
          {LOGIN_HERO_POINTS.map((point) => (
            <span key={point}>{point}</span>
          ))}
        </div>
      </div>
      <div className="hero-foot">PROYECTO ACADÉMICO · PROTOTIPO INTERACTIVO</div>
    </div>
  )
}
