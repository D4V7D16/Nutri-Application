import type { SelectOption } from '@/shared/ui'
import type { LoginMode, LoginModeCopy, Sex } from './types'

// When false, the "forgot password" link, mode and reset route are hidden; the recovery code stays in place.
export const PASSWORD_RECOVERY_ENABLED: boolean = false

export const PASSWORD_MIN_LENGTH = 9
export const PASSWORD_MAX_LENGTH = 128
export const MIN_AGE = 13
export const MAX_AGE = 120

export const SIGNUP_FIELDS = ['name', 'email', 'password', 'confirmPassword', 'birthDate', 'sex', 'acceptTerms'] as const
export const PERSONAL_DATA_FIELDS = ['name', 'birthDate', 'sex'] as const
export const RESET_PASSWORD_FIELDS = ['password', 'confirmPassword'] as const

export const SEX_OPTIONS: readonly SelectOption<Sex | ''>[] = [
  { value: '', label: 'Selecciona una opción' },
  { value: 'female', label: 'Femenino' },
  { value: 'male', label: 'Masculino' },
]

export const AUTH_MESSAGES = {
  missingCredentials: 'Ingresa un correo y una contraseña',
  recoverySent: 'Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña. Revisa también la carpeta de spam.',
  passwordReset: 'Tu contraseña fue actualizada. Inicia sesión con tu nueva contraseña.',
  loggedIn: 'Sesión iniciada',
  signedUp: 'Tu cuenta fue creada',
  loggedOut: 'Sesión cerrada',
  accountDeleted: 'Tu cuenta y tus datos fueron eliminados',
  sessionLoading: 'Cargando tu sesión…',
} as const

export const PERSONAL_DATA_INCOMPLETE_MESSAGE = 'Tus datos personales están incompletos. Revísalos y guárdalos para continuar.'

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

export const RESET_PASSWORD_COPY = {
  eyebrow: 'RECUPERA TU ACCESO',
  title: 'Restablecer contraseña',
  subtitle: 'Crea una nueva contraseña para tu cuenta.',
  passwordLabel: 'Nueva contraseña',
  passwordPlaceholder: 'Ingresa tu nueva contraseña',
  submit: 'Guardar contraseña',
  submitting: 'Guardando...',
  alertTitle: 'No pudimos restablecer tu contraseña',
  missingTokenTitle: 'Enlace incompleto',
  missingToken: 'Este enlace no es válido. Abre el enlace completo del correo o solicita uno nuevo.',
  invalidTokenTitle: 'Enlace vencido o no válido',
  invalidToken: 'Este enlace ya se usó, venció o no es válido. Solicita uno nuevo para restablecer tu contraseña.',
  requestNewLink: 'Solicitar un nuevo enlace',
  backToLogin: 'Volver a iniciar sesión',
} as const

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
    eyebrow: 'BIENVENIDO DE NUEVO',
    title: 'Inicia sesión',
    subtitle: 'Ingresa a tu cuenta para continuar con tu plan.',
    submitLabel: 'Iniciar sesión',
    submittingLabel: 'Iniciando sesión...',
    alertTitle: 'No pudimos iniciar sesión',
    switchPrompt: '¿Aún no tienes una cuenta?',
    switchAction: 'Crear cuenta',
    switchTarget: 'signup',
  },
  signup: {
    eyebrow: 'COMIENZA TU BIENESTAR',
    title: 'Crear tu cuenta',
    subtitle: 'Regístrate para empezar a personalizar tu bienestar.',
    submitLabel: 'Crear cuenta',
    submittingLabel: 'Creando cuenta...',
    alertTitle: 'No pudimos crear tu cuenta',
    switchPrompt: '¿Ya tienes una cuenta?',
    switchAction: 'Iniciar sesión',
    switchTarget: 'login',
  },
  forgot: {
    eyebrow: 'RECUPERA TU ACCESO',
    title: 'Recuperar contraseña',
    subtitle: 'Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.',
    submitLabel: 'Enviar enlace',
    submittingLabel: 'Enviando...',
    alertTitle: 'No pudimos enviar el enlace',
    switchPrompt: '¿Ya recuerdas tu contraseña?',
    switchAction: 'Volver a iniciar sesión',
    switchTarget: 'login',
  },
}

export const LOGIN_HERO_POINTS = ['✓ Tu plan, a tu ritmo', '✓ Seguimiento de tu progreso', '✓ Organización de tu despensa'] as const
