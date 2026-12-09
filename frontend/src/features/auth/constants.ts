import type { SelectOption } from '@/shared/ui'
import type { LoginMode, LoginModeCopy, Sex } from './types'

export const PASSWORD_MIN_LENGTH = 9
export const PASSWORD_MAX_LENGTH = 128
export const MIN_AGE = 13
export const MAX_AGE = 120

export const SIGNUP_FIELDS = ['name', 'email', 'password', 'confirmPassword', 'birthDate', 'sex', 'acceptTerms'] as const
export const PERSONAL_DATA_FIELDS = ['name', 'birthDate', 'sex'] as const

export const SEX_OPTIONS: readonly SelectOption<Sex | ''>[] = [
  { value: '', label: 'Selecciona una opción' },
  { value: 'female', label: 'Femenino' },
  { value: 'male', label: 'Masculino' },
]

export const AUTH_MESSAGES = {
  missingCredentials: 'Ingresa un correo y una contraseña',
  recoverySent: 'Si el correo existe, recibirás instrucciones (simulación)',
  loggedIn: 'Sesión iniciada',
  signedUp: 'Tu cuenta fue creada',
  signedUpWithoutPersonalData: 'Tu cuenta fue creada, pero no pudimos guardar tus datos personales. Revísalos en tu perfil.',
  loggedOut: 'Sesión cerrada',
  accountDeleted: 'Tu cuenta y tus datos fueron eliminados',
  sessionLoading: 'Cargando tu sesión…',
} as const

export const PERSONAL_DATA_PENDING_MESSAGE =
  'Tu cuenta fue creada, pero no pudimos guardar tus datos personales. Revísalos y guárdalos de nuevo.'

export const AUTH_VALIDATION_MESSAGES = {
  nameRequired: 'Ingresa tu nombre.',
  emailRequired: 'Ingresa tu correo electrónico.',
  emailInvalid: 'Ingresa un correo electrónico válido.',
  passwordWeak: `La contraseña debe tener mínimo ${PASSWORD_MIN_LENGTH} caracteres, un número y un carácter especial.`,
  passwordTooLong: `La contraseña no puede superar ${PASSWORD_MAX_LENGTH} caracteres.`,
  birthDateRequired: 'Ingresa tu fecha de nacimiento.',
  birthDateOutOfRange: `Debes tener entre ${MIN_AGE} y ${MAX_AGE} años.`,
  sexRequired: 'Selecciona tu sexo.',
  confirmRequired: 'Confirma tu contraseña.',
  passwordMismatch: 'Las contraseñas no coinciden.',
  termsRequired: 'Debes aceptar los términos y la autorización de tratamiento de datos para crear tu cuenta.',
  deletePasswordRequired: 'Ingresa tu contraseña para confirmar.',
} as const

// Copy for the backend error codes the auth screens handle; any other code shows the backend message.
export const AUTH_ERROR_MESSAGES: Partial<Record<string, string>> = {
  INVALID_CREDENTIALS: 'Correo o contraseña incorrectos.',
  EMAIL_TAKEN: 'Ya existe una cuenta con ese correo.',
  TOO_MANY_REQUESTS: 'Hiciste demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
}

export const DELETE_ACCOUNT_COPY = {
  title: 'Eliminar cuenta',
  description:
    'Se eliminarán tu cuenta y toda tu información: perfil, mediciones, objetivos, despensa, planes, rutinas y advertencias. Esta acción no se puede deshacer.',
  confirmLabel: 'Entiendo que esta acción es permanente y quiero eliminar mi cuenta.',
  wrongPassword: 'La contraseña no es correcta.',
  submit: 'Eliminar cuenta',
  submitting: 'Eliminando…',
  cancel: 'Cancelar',
} as const

export const TERMS_LABEL =
  'Acepto los términos y condiciones y autorizo el tratamiento de mis datos personales, incluidos los datos sensibles de salud (Ley 1581 de 2012).'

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
