export type UserRole = 'user' | 'student' | 'nutritionist'

export interface StoredUser {
  id: string
  name: string
  email: string
  passwordHash: string
  passwordSalt: string
  role: UserRole
  createdAt: string
  updatedAt: string
  isActive: boolean
}

export type User = Omit<StoredUser, 'passwordHash' | 'passwordSalt'>

export interface Session {
  userId: string
  startedAt: string
}

export interface Credentials {
  email: string
  password: string
}

export type UserProfileUpdate = Pick<User, 'name' | 'email' | 'role'>

export type AuthErrorCode = 'invalid_credentials' | 'email_taken'

export type AuthResult = { ok: true; user: User } | { ok: false; error: AuthErrorCode }

export type LoginMode = 'login' | 'signup' | 'forgot'

export interface LoginModeCopy {
  title: string
  subtitle: string
  submitLabel: string
  switchPrompt: string
  switchAction: string
  switchTarget: LoginMode
}

export interface AuthContextValue {
  user: User | null
  login: (credentials: Credentials) => Promise<AuthResult>
  signup: (credentials: Credentials) => Promise<AuthResult>
  loginDemo: () => Promise<void>
  logout: () => void
  updateProfile: (update: UserProfileUpdate) => AuthResult
  resetAllData: () => void
}
