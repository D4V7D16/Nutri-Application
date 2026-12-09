export interface User {
  id: string
  name: string
  email: string
}

export interface Credentials {
  email: string
  password: string
}

export interface LoginData extends Credentials {
  remember: boolean
}

export type Sex = 'female' | 'male'

export interface AccountData extends Credentials {
  name: string
}

export interface PersonalData {
  name: string
  birthDate: string
  sex: Sex
}

export type SignupData = AccountData & Omit<PersonalData, 'name'>

export type PersonalDataField = keyof PersonalData

export interface PendingPersonalData {
  draft: PersonalData
  message: string
  fieldErrors: Partial<Record<PersonalDataField, string>>
}

export interface SignupResult {
  personalDataSaved: boolean
}

export interface AuthSession {
  token: string
  user: User
}

export type SignupField = 'name' | 'email' | 'password' | 'confirmPassword' | 'birthDate' | 'sex' | 'acceptTerms'

export interface SignupForm {
  name: string
  email: string
  password: string
  confirmPassword: string
  birthDate: string
  sex: Sex | ''
  acceptTerms: boolean
}

export interface PasswordRequirement {
  id: 'length' | 'number' | 'special'
  label: string
  valid: boolean
}

export type LoginMode = 'login' | 'signup' | 'forgot'

export interface LoginLocationState {
  mode?: LoginMode
  notice?: string
}

export interface LoginModeCopy {
  eyebrow: string
  title: string
  subtitle: string
  submitLabel: string
  submittingLabel: string
  alertTitle: string
  switchPrompt: string
  switchAction: string
  switchTarget: LoginMode
}

export type ResetPasswordField = 'password' | 'confirmPassword'

export interface ResetPasswordForm {
  password: string
  confirmPassword: string
}

export interface PasswordResetData {
  token: string
  password: string
}

export interface AuthContextValue {
  user: User | null
  login: (data: LoginData) => Promise<void>
  signup: (data: SignupData) => Promise<SignupResult>
  logout: () => void
  deleteAccount: (password: string) => Promise<void>
}
