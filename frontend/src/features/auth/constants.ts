import type { AuthErrorCode, LoginMode, LoginModeCopy } from './types'

export const DEMO_ACCOUNT = {
  name: 'Jenny',
  email: 'jenny@demo.com',
  password: 'demo1234',
  daysSinceSignup: 11,
} as const

export const AUTH_MESSAGES = {
  missingCredentials: 'Ingresa un correo y una contraseña',
  recoverySent: 'Si el correo existe, recibirás instrucciones (simulación)',
  loggedIn: 'Inicio de sesión de demostración',
  signedUp: 'Cuenta creada en modo demostración',
  demoEntered: 'Entraste al modo demostración',
  loggedOut: 'Sesión cerrada',
} as const

export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos',
  email_taken: 'Ya existe una cuenta con ese correo',
}

export const LOGIN_MODE_COPY: Record<LoginMode, LoginModeCopy> = {
  login: {
    title: 'Inicia sesión',
    subtitle: 'Ingresa a tu cuenta para continuar con tu plan.',
    submitLabel: 'Iniciar sesión',
    switchPrompt: '¿Aún no tienes una cuenta?',
    switchAction: 'Crear cuenta',
    switchTarget: 'signup',
  },
  signup: {
    title: 'Crear tu cuenta',
    subtitle: 'Regístrate para empezar a personalizar tu bienestar.',
    submitLabel: 'Crear cuenta',
    switchPrompt: '¿Ya tienes una cuenta?',
    switchAction: 'Iniciar sesión',
    switchTarget: 'login',
  },
  forgot: {
    title: 'Recuperar contraseña',
    subtitle: 'Te ayudaremos a recuperar el acceso a tu cuenta.',
    submitLabel: 'Enviar instrucciones',
    switchPrompt: '¿Ya recuerdas tu contraseña?',
    switchAction: 'Volver a iniciar sesión',
    switchTarget: 'login',
  },
}

export const LOGIN_HERO_POINTS = ['✓ Tu plan, a tu ritmo', '✓ Seguimiento de tu progreso', '✓ Organización de tu despensa'] as const
